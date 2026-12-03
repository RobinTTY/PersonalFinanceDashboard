using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using RobinTTY.PersonalFinanceDashboard.Core.DataProviders;
using RobinTTY.PersonalFinanceDashboard.Core.Extensions;
using RobinTTY.PersonalFinanceDashboard.Core.Models;
using RobinTTY.PersonalFinanceDashboard.Infrastructure.Services.DataSynchronization.Interfaces;

namespace RobinTTY.PersonalFinanceDashboard.Infrastructure.Services.DataSynchronization;

/// <summary>
/// Synchronizes the transactions of bank accounts with the data providers the accounts originate from.
/// </summary>
public class TransactionSyncHandler(
    ApplicationDbContext dbContext,
    BankDataProviderRegistry providers,
    ThirdPartyDataRetrievalMetadataService dataRetrievalMetadataService,
    TimeProvider timeProvider,
    ILogger<TransactionSyncHandler> logger) : ITransactionSyncHandler
{
    // How long a bank may take to book a pending transaction
    private static readonly TimeSpan MaxBookingDelay = TimeSpan.FromDays(14);

    private sealed record SyncedAccount(Guid Id, DataSource Source, string ExternalId);

    /// <inheritdoc />
    public async Task<SynchronizationResult> SynchronizeData(bool forceThirdPartySync = false,
        CancellationToken cancellationToken = default)
    {
        var result = SynchronizationResult.None;
        foreach (var accounts in (await GetActiveAccounts(cancellationToken)).GroupBy(account => account.Source))
        {
            if (providers.TryGet(accounts.Key, out var provider))
                result += await SynchronizeAccounts(provider, accounts.ToList(), forceThirdPartySync,
                    cancellationToken);
        }

        return result;
    }

    private async Task<SynchronizationResult> SynchronizeAccounts(IBankDataProvider provider,
        List<SyncedAccount> accounts, bool forceThirdPartySync, CancellationToken cancellationToken)
    {
        var result = SynchronizationResult.None;
        var dueAccountIds = await dataRetrievalMetadataService.GetEntitiesDueForRetrieval(provider.Source,
            ThirdPartyDataType.Transactions, accounts.Select(account => account.Id).ToList(), cancellationToken);

        foreach (var account in accounts)
        {
            if (!dueAccountIds.Contains(account.Id) && !forceThirdPartySync)
            {
                logger.LogDebug(
                    "Transaction data for account with id {AccountId} is not stale or waiting to be retried. Skipping synchronization with third party.",
                    account.Id);
                result += SynchronizationResult.OneSkipped;
                continue;
            }

            var response = await provider.GetTransactions(account.ExternalId, cancellationToken);
            if (!response.IsSuccessful)
            {
                var nextRetryTime = await dataRetrievalMetadataService.RecordFailedRetrieval(provider.Source,
                    ThirdPartyDataType.Transactions, account.Id, response.Error, cancellationToken);
                logger.LogWarning(
                    "Encountered error while getting transactions for account with id {AccountId} from {DataSource}, retrying after {NextRetryTime}. Summary: {ErrorSummary} Detail: {ErrorDetail}",
                    account.Id, provider.Source, nextRetryTime, response.Error.Summary, response.Error.Detail);
                result += SynchronizationResult.OneFailed;
                continue;
            }

            await SaveTransactions(provider.Source, account.Id, response.Result, cancellationToken);
            logger.LogInformation("Synced {Count} transactions of account with id {AccountId} from {DataSource}",
                response.Result.Count, account.Id, provider.Source);
            result += SynchronizationResult.OneRetrieved;
        }

        return result;
    }

    /// <summary>
    /// Saves the transactions retrieved for an account, removes its pending transactions that the data source no
    /// longer returns and records the retrieval, all in one database transaction.
    /// </summary>
    private async Task SaveTransactions(DataSource source, Guid accountId,
        IReadOnlyList<Transaction> fetchedTransactions, CancellationToken cancellationToken)
    {
        await using var databaseTransaction = await dbContext.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            var account = await dbContext.BankAccounts.SingleAsync(account => account.Id == accountId,
                cancellationToken);
            var fetchedIds = fetchedTransactions.Select(transaction => transaction.ExternalId!).Distinct().ToList();
            var storedTransactions = await dbContext.Transactions
                .Where(transaction => transaction.BankAccount!.Id == accountId && transaction.Source == source &&
                                      (transaction.Status == TransactionStatus.Pending ||
                                       fetchedIds.Contains(transaction.ExternalId!)))
                .ToListAsync(cancellationToken);

            var removedPending = RemoveOutdatedPendingTransactions(accountId, storedTransactions, fetchedIds);
            var added = AddOrUpdateTransactions(account, storedTransactions, fetchedTransactions);
            CarryOverUserData(removedPending, added);

            await dbContext.SaveChangesAsync(cancellationToken);
            await dataRetrievalMetadataService.ResetDataExpiry(source, ThirdPartyDataType.Transactions, accountId,
                cancellationToken);
            await databaseTransaction.CommitAsync(cancellationToken);
        }
        catch
        {
            // The rolled back changes mustn't be saved with the next account
            dbContext.ChangeTracker.Clear();
            throw;
        }
    }

    private async Task<List<SyncedAccount>> GetActiveAccounts(CancellationToken cancellationToken)
    {
        var utcNow = timeProvider.GetUtcNow().UtcDateTime;

        var accounts = await dbContext.BankAccounts
            .Where(account => account.ExternalId != null &&
                              account.AssociatedAuthenticationRequests.Any(request =>
                                  request.Status == AuthenticationStatus.Active))
            .Select(account => new
            {
                account.Id, account.Source, account.ExternalId,
                Requests = account.AssociatedAuthenticationRequests
                    .Where(request => request.Status == AuthenticationStatus.Active)
                    .ToList()
            })
            .ToListAsync(cancellationToken);

        // The access expiry depends on each request's validity, so it's checked after loading
        return accounts
            .Where(account => account.Requests.Any(request => request.IsActive(utcNow)))
            .Select(account => new SyncedAccount(account.Id, account.Source, account.ExternalId!))
            .ToList();
    }

    /// <summary>
    /// Removes the pending transactions of an account that the data source no longer returns, because they were
    /// booked (usually under a different id) or cancelled.
    /// </summary>
    /// <returns>The removed transactions.</returns>
    private List<Transaction> RemoveOutdatedPendingTransactions(Guid accountId,
        List<Transaction> storedTransactions, List<string> fetchedIds)
    {
        var fetched = fetchedIds.ToHashSet();
        var outdated = storedTransactions
            .Where(transaction => transaction.Status == TransactionStatus.Pending &&
                                  !fetched.Contains(transaction.ExternalId!))
            .ToList();
        dbContext.Transactions.RemoveRange(outdated);
        if (outdated.Count > 0)
            logger.LogDebug("Removed {Count} outdated pending transactions of account with id {AccountId}",
                outdated.Count, accountId);

        return outdated;
    }

    /// <summary>
    /// Updates the stored transactions with the fetched ones and adds those that aren't stored yet. Booked
    /// transactions are updated too, since some banks change them afterwards (e.g. their remittance information).
    /// </summary>
    /// <returns>The added transactions.</returns>
    private List<Transaction> AddOrUpdateTransactions(BankAccount account, List<Transaction> storedTransactions,
        IReadOnlyList<Transaction> fetchedTransactions)
    {
        var stored = storedTransactions.ToDictionary(transaction => transaction.ExternalId!);
        var added = new List<Transaction>();
        foreach (var fetchedTransaction in fetchedTransactions)
        {
            if (stored.TryGetValue(fetchedTransaction.ExternalId!, out var storedTransaction))
            {
                storedTransaction.UpdateNonNavigationProperties(fetchedTransaction);
                continue;
            }

            var newTransaction = Transaction.CreateWithoutNavigationProperties(fetchedTransaction);
            newTransaction.BankAccount = account;
            dbContext.Transactions.Add(newTransaction);
            stored[newTransaction.ExternalId!] = newTransaction;
            added.Add(newTransaction);
        }

        return added;
    }

    /// <summary>
    /// Moves the category and notes of removed pending transactions to the booked transactions that most likely
    /// replaced them: same amount and currency, booked within <see cref="MaxBookingDelay"/>, preferring the same
    /// counterparty and then the closest date. Each booked transaction takes over at most one pending transaction.
    /// </summary>
    private static void CarryOverUserData(List<Transaction> removedPending, List<Transaction> added)
    {
        var candidates = added.Where(transaction => transaction.Status == TransactionStatus.Booked).ToList();
        foreach (var pending in removedPending.Where(pending => pending.Category != null || pending.Notes != null))
        {
            var pendingDate = pending.ValueDate ?? pending.BookingDate;
            var booked = candidates
                .Where(booked => booked.Amount == pending.Amount && booked.Currency == pending.Currency &&
                                 DaysApart(pendingDate, booked.ValueDate ?? booked.BookingDate) <=
                                 MaxBookingDelay.TotalDays)
                .OrderByDescending(booked => Counterparty(booked) == Counterparty(pending))
                .ThenBy(booked => DaysApart(pendingDate, booked.ValueDate ?? booked.BookingDate))
                .FirstOrDefault();
            if (booked == null)
                continue;

            booked.Category = pending.Category;
            booked.Notes = pending.Notes;
            candidates.Remove(booked);
        }
    }

    private static double DaysApart(DateTime? first, DateTime? second) =>
        first is { } a && second is { } b ? Math.Abs((a - b).TotalDays) : double.MaxValue;

    private static string? Counterparty(Transaction transaction) =>
        (transaction.Amount < 0 ? transaction.Payee : transaction.Payer)?.Trim().ToUpperInvariant();
}
