using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using RobinTTY.PersonalFinanceDashboard.Core.Extensions;
using RobinTTY.PersonalFinanceDashboard.Core.Models;

namespace RobinTTY.PersonalFinanceDashboard.Infrastructure.Repositories;

/// <summary>
/// Manages <see cref="Transaction"/> data retrieval.
/// </summary>
public class TransactionRepository
{
    private readonly ApplicationDbContext _dbContext;
    private readonly ILogger<TransactionRepository> _logger;
    private readonly TimeProvider _timeProvider;

    /// <summary>
    /// Creates a new instance of <see cref="TransactionRepository"/>.
    /// </summary>
    /// <param name="dbContext">The <see cref="ApplicationDbContext"/> to use for data retrieval.</param>
    /// <param name="logger">Logger used for monitoring purposes.</param>
    /// <param name="timeProvider">Provides the current time.</param>
    public TransactionRepository(ApplicationDbContext dbContext, ILogger<TransactionRepository> logger,
        TimeProvider timeProvider)
    {
        _dbContext = dbContext;
        _logger = logger;
        _timeProvider = timeProvider;
    }

    /// <summary>
    /// Gets all <see cref="Transaction"/>s.
    /// </summary>
    /// <param name="search">Text that the payer, payee, description, category or notes contain, ignoring the case of
    /// ASCII letters. <c>null</c> or whitespace matches all transactions.</param>
    /// <param name="order">The order of the transactions.</param>
    /// <returns>The matched <see cref="Transaction"/>s.</returns>
    public IQueryable<Transaction> GetTransactions(string? search = null,
        TransactionOrder order = TransactionOrder.NewestFirst)
    {
        var transactions = _dbContext.Transactions.AsQueryable();
        if (!string.IsNullOrWhiteSpace(search))
        {
            var pattern = $"%{EscapeLikePattern(search.Trim())}%";
            transactions = transactions.Where(transaction =>
                EF.Functions.Like(transaction.Payer, pattern, LikeEscapeCharacter) ||
                EF.Functions.Like(transaction.Payee, pattern, LikeEscapeCharacter) ||
                EF.Functions.Like(transaction.Description, pattern, LikeEscapeCharacter) ||
                EF.Functions.Like(transaction.Category, pattern, LikeEscapeCharacter) ||
                EF.Functions.Like(transaction.Notes, pattern, LikeEscapeCharacter));
        }

        var ordered = order == TransactionOrder.OldestFirst
            ? transactions.OrderBy(transaction => transaction.Date)
            : transactions.OrderByDescending(transaction => transaction.Date);
        // Same-day transactions need a fixed order to be paged
        return ordered.ThenBy(transaction => transaction.Id);
    }

    /// <summary>
    /// Gets all transactions associated with an account.
    /// </summary>
    /// <param name="accountId">The account id the transactions are associated with.</param>
    /// <param name="search">Text that the payer, payee, description, category or notes contain, see
    /// <see cref="GetTransactions"/>.</param>
    /// <param name="order">The order of the transactions.</param>
    /// <returns>A list of matched <see cref="Transaction"/>s.</returns>
    public IQueryable<Transaction> GetTransactionsByAccountId(Guid accountId, string? search = null,
        TransactionOrder order = TransactionOrder.NewestFirst) =>
        GetTransactions(search, order)
            .Where(transaction => transaction.BankAccount != null && transaction.BankAccount.Id == accountId);

    /// <summary>
    /// Adds a new <see cref="Transaction"/> to the specified <see cref="BankAccount"/>.
    /// </summary>
    /// <param name="transaction">The <see cref="Transaction"/> to add.</param>
    /// <param name="bankAccountId">The id of the <see cref="BankAccount"/> the transaction belongs to.</param>
    /// <param name="cancellationToken">A token to signal cancellation.</param>
    /// <returns>The added <see cref="Transaction"/>, or <see langword="null"/> if the bank account doesn't exist.</returns>
    public async Task<Transaction?> AddTransaction(Transaction transaction, Guid bankAccountId,
        CancellationToken cancellationToken = default)
    {
        var bankAccount = await _dbContext.BankAccounts.SingleOrDefaultAsync(account => account.Id == bankAccountId,
            cancellationToken);
        if (bankAccount == null)
            return null;

        transaction.BankAccount = bankAccount;
        await _dbContext.Transactions.AddAsync(transaction, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return transaction;
    }

    /// <summary>
    /// Updates the user-entered properties of an existing <see cref="Transaction"/>.
    /// </summary>
    /// <param name="transactionId">The id of the <see cref="Transaction"/> to update.</param>
    /// <param name="category">The category this transaction belongs to, blank to remove it.</param>
    /// <param name="notes">User created notes for this transaction, blank to remove them.</param>
    /// <param name="cancellationToken">A token to signal cancellation.</param>
    /// <returns>The updated <see cref="Transaction"/>, or <see langword="null"/> if it doesn't exist.</returns>
    public async Task<Transaction?> UpdateTransaction(Guid transactionId, string? category, string? notes,
        CancellationToken cancellationToken = default)
    {
        var transaction =
            await _dbContext.Transactions.SingleOrDefaultAsync(t => t.Id == transactionId, cancellationToken);
        if (transaction == null)
            return null;

        transaction.Category = string.IsNullOrWhiteSpace(category) ? null : category;
        transaction.Notes = string.IsNullOrWhiteSpace(notes) ? null : notes;
        await _dbContext.SaveChangesAsync(cancellationToken);

        return transaction;
    }

    /// <summary>
    /// Deletes an existing <see cref="Transaction"/>. Synchronized transactions of accounts that are still
    /// synchronized aren't deleted, since the synchronization would recreate them.
    /// </summary>
    /// <param name="transactionId">The id of the <see cref="Transaction"/> to delete.</param>
    /// <param name="cancellationToken">A token to signal cancellation.</param>
    /// <returns>Whether the transaction was deleted.</returns>
    public async Task<DeleteResult> DeleteTransaction(Guid transactionId,
        CancellationToken cancellationToken = default)
    {
        var transaction = await _dbContext.Transactions
            .Include(t => t.BankAccount)
            .ThenInclude(account => account!.AssociatedAuthenticationRequests)
            .SingleOrDefaultAsync(t => t.Id == transactionId, cancellationToken);
        if (transaction == null)
            return DeleteResult.NotFound;
        if (!transaction.IsManual() &&
            transaction.BankAccount?.IsSynchronized(_timeProvider.GetUtcNow().UtcDateTime) == true)
            return DeleteResult.Synchronized;

        await _dbContext.Transactions.Where(t => t.Id == transactionId).ExecuteDeleteAsync(cancellationToken);
        return DeleteResult.Deleted;
    }

    private const string LikeEscapeCharacter = "\\";

    // So that searching for "%" or "_" finds them instead of matching anything
    private static string EscapeLikePattern(string text) => text
        .Replace(LikeEscapeCharacter, LikeEscapeCharacter + LikeEscapeCharacter)
        .Replace("%", LikeEscapeCharacter + "%")
        .Replace("_", LikeEscapeCharacter + "_");
}
