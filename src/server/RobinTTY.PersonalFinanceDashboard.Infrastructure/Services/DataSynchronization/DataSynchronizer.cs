using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using RobinTTY.PersonalFinanceDashboard.Core.Extensions;
using RobinTTY.PersonalFinanceDashboard.Core.Models;
using RobinTTY.PersonalFinanceDashboard.Infrastructure.Services.DataSynchronization.Interfaces;

namespace RobinTTY.PersonalFinanceDashboard.Infrastructure.Services.DataSynchronization;

/// <inheritdoc />
public class DataSynchronizer(
    ApplicationDbContext dbContext,
    DataSynchronizationLock synchronizationLock,
    DataSynchronizationTrigger trigger,
    IBankingInstitutionSyncHandler bankingInstitutionSyncHandler,
    IAuthenticationRequestSyncHandler authenticationRequestSyncHandler,
    IBankAccountSyncHandler bankAccountSyncHandler,
    ITransactionSyncHandler transactionSyncHandler,
    ThirdPartyDataRetrievalMetadataService dataRetrievalMetadataService,
    IDataSynchronizationNotifier notifier,
    TimeProvider timeProvider,
    ILogger<DataSynchronizer> logger) : IDataSynchronizer
{
    // Authentication requests add the accounts whose details and transactions are retrieved afterward
    private static readonly ThirdPartyDataType[] SynchronizationOrder =
    [
        ThirdPartyDataType.BankingInstitutions, ThirdPartyDataType.AuthenticationRequests,
        ThirdPartyDataType.BankAccounts, ThirdPartyDataType.Transactions
    ];

    /// <inheritdoc />
    public Task<SynchronizationSummary> SynchronizeAll(bool forceThirdPartySync = false,
        CancellationToken cancellationToken = default) =>
        Run(async summary =>
        {
            foreach (var dataType in SynchronizationOrder)
                summary.Add(dataType, await SynchronizeDataType(dataType, forceThirdPartySync, cancellationToken));
        }, cancellationToken);

    /// <inheritdoc />
    public Task<SynchronizationSummary> Synchronize(ThirdPartyDataType dataType, bool forceThirdPartySync = false,
        CancellationToken cancellationToken = default) =>
        Run(async summary =>
                summary.Add(dataType, await SynchronizeDataType(dataType, forceThirdPartySync, cancellationToken)),
            cancellationToken);

    /// <inheritdoc />
    public Task<SynchronizationSummary> RefreshAuthenticationRequest(Guid authenticationRequestId,
        CancellationToken cancellationToken = default) => Run(async summary =>
    {
        var requestResult =
            await authenticationRequestSyncHandler.SynchronizeData(authenticationRequestId, true, cancellationToken);
        summary.Add(ThirdPartyDataType.AuthenticationRequests, requestResult);
        if (!requestResult.Succeeded)
            return;

        var request = await dbContext.AuthenticationRequests
            .Include(request => request.AssociatedAccounts)
            .SingleOrDefaultAsync(request => request.Id == authenticationRequestId, cancellationToken);
        if (request == null || !request.IsActive(timeProvider.GetUtcNow().UtcDateTime) ||
            request.AssociatedAccounts.Count == 0)
            return;

        // So the accounts have their details and balances before the request is returned
        foreach (var accountId in request.AssociatedAccounts.Select(account => account.Id).ToList())
            summary.Add(ThirdPartyDataType.BankAccounts,
                await bankAccountSyncHandler.SynchronizeData(accountId, cancellationToken: cancellationToken));

        trigger.RequestSynchronization();
    }, cancellationToken);

    private Task<SynchronizationResult> SynchronizeDataType(ThirdPartyDataType dataType, bool forceThirdPartySync,
        CancellationToken cancellationToken)
    {
        return dataType switch
        {
            ThirdPartyDataType.BankingInstitutions =>
                bankingInstitutionSyncHandler.SynchronizeData(forceThirdPartySync, cancellationToken),
            ThirdPartyDataType.AuthenticationRequests =>
                authenticationRequestSyncHandler.SynchronizeData(forceThirdPartySync: forceThirdPartySync,
                    cancellationToken: cancellationToken),
            ThirdPartyDataType.BankAccounts =>
                bankAccountSyncHandler.SynchronizeData(forceThirdPartySync: forceThirdPartySync,
                    cancellationToken: cancellationToken),
            ThirdPartyDataType.Transactions =>
                transactionSyncHandler.SynchronizeData(forceThirdPartySync, cancellationToken),
            _ => throw new ArgumentOutOfRangeException(nameof(dataType), dataType, null)
        };
    }

    private async Task<SynchronizationSummary> Run(Func<SynchronizationSummary, Task> synchronize,
        CancellationToken cancellationToken)
    {
        var summary = new SynchronizationSummary();
        bool retrievedData;
        using (await synchronizationLock.Acquire(cancellationToken))
        {
            var recordedBefore = dataRetrievalMetadataService.RecordedRetrievals;
            await synchronize(summary);
            retrievedData = dataRetrievalMetadataService.RecordedRetrievals != recordedBefore;
        }

        LogSummary(summary);
        if (retrievedData)
            await notifier.NotifyDataSynchronized();

        return summary;
    }

    private void LogSummary(SynchronizationSummary summary)
    {
        if (!summary.Succeeded)
            logger.LogWarning("Not all third-party data could be synchronized. {SynchronizationSummary}", summary);
        // Most runs find nothing due, which would otherwise log every few minutes
        else if (summary.Retrieved > 0)
            logger.LogInformation("Synchronized third-party data. {SynchronizationSummary}", summary);
        else
            logger.LogDebug("No third-party data was due for synchronization. {SynchronizationSummary}", summary);
    }
}
