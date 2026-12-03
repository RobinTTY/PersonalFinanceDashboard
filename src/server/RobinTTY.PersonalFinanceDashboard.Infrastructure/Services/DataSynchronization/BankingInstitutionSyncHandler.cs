using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using RobinTTY.PersonalFinanceDashboard.Core.DataProviders;
using RobinTTY.PersonalFinanceDashboard.Core.Models;
using RobinTTY.PersonalFinanceDashboard.Infrastructure.Services.DataSynchronization.Interfaces;

namespace RobinTTY.PersonalFinanceDashboard.Infrastructure.Services.DataSynchronization;

/// <summary>
/// Synchronizes the banking institutions of the registered data providers with the database.
/// </summary>
public class BankingInstitutionSyncHandler(
    ApplicationDbContext dbContext,
    BankDataProviderRegistry providers,
    ThirdPartyDataRetrievalMetadataService dataRetrievalMetadataService,
    ILogger<BankingInstitutionSyncHandler> logger) : IBankingInstitutionSyncHandler
{
    /// <inheritdoc />
    public async Task<SynchronizationResult> SynchronizeData(bool forceThirdPartySync = false,
        CancellationToken cancellationToken = default)
    {
        var result = SynchronizationResult.None;
        foreach (var provider in providers.All)
            result += await SynchronizeAllInstitutions(provider, forceThirdPartySync, cancellationToken);

        return result;
    }

    private async Task<SynchronizationResult> SynchronizeAllInstitutions(IBankDataProvider provider,
        bool forceThirdPartySync, CancellationToken cancellationToken)
    {
        if (!await IsSynchronizationDue(provider.Source, forceThirdPartySync, cancellationToken))
            return SynchronizationResult.OneSkipped;

        var response = await provider.GetBankingInstitutions(cancellationToken: cancellationToken);
        if (!response.IsSuccessful)
        {
            LogFailure(provider.Source, response.Error);
            await dataRetrievalMetadataService.RecordFailedRetrieval(provider.Source,
                ThirdPartyDataType.BankingInstitutions, null, response.Error, cancellationToken);
            return SynchronizationResult.OneFailed;
        }

        await AddUpdateOrDeleteBankingInstitutions(provider.Source, response.Result, cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);
        await dataRetrievalMetadataService.ResetDataExpiry(provider.Source, ThirdPartyDataType.BankingInstitutions,
            cancellationToken: cancellationToken);
        logger.LogInformation("Synced {Count} banking institutions from {DataSource}", response.Result.Count,
            provider.Source);

        return SynchronizationResult.OneRetrieved;
    }

    private async Task<bool> IsSynchronizationDue(DataSource source, bool forceThirdPartySync,
        CancellationToken cancellationToken)
    {
        if (forceThirdPartySync ||
            await dataRetrievalMetadataService.IsRetrievalDue(source, ThirdPartyDataType.BankingInstitutions,
                cancellationToken: cancellationToken))
            return true;

        logger.LogDebug(
            "{DataType} data of {DataSource} is not stale or waiting to be retried. Skipping synchronization with third party.",
            ThirdPartyDataType.BankingInstitutions, source);
        return false;
    }

    private void LogFailure(DataSource source, ThirdPartyError error)
    {
        logger.LogWarning(
            "Could not retrieve banking institutions from {DataSource}. Summary: {ErrorSummary} Detail: {ErrorDetail}",
            source, error.Summary, error.Detail);
    }

    /// <summary>
    /// Uses the provided banking institutions to update the database. Upserts existing entries, and removes the
    /// existing ones that aren't contained in the provided data, or marks them as discontinued while accounts or
    /// connections still use them.
    /// </summary>
    /// <param name="source">The data source the institutions were retrieved from.</param>
    /// <param name="bankingInstitutions">A list of banking institutions to be saved in the database.</param>
    /// <param name="cancellationToken">A token to signal cancellation.</param>
    /// <returns>A task representing the asynchronous operation.</returns>
    private async Task AddUpdateOrDeleteBankingInstitutions(DataSource source,
        IReadOnlyList<BankingInstitution> bankingInstitutions, CancellationToken cancellationToken)
    {
        // Institutions of other data sources (e.g. manually created ones) aren't managed by this sync
        var allInstitutionsInDb = await dbContext.BankingInstitutions
            .Where(institution => institution.Source == source).ToListAsync(cancellationToken);
        // Optimization for initial seeding (empty db)
        if (allInstitutionsInDb.Count == 0)
        {
            dbContext.AddRange(bankingInstitutions.DistinctBy(bi => bi.ExternalId));
            return;
        }

        var incomingInstitutionsDict = bankingInstitutions
            .DistinctBy(bi => bi.ExternalId)
            .ToDictionary(bi => bi.ExternalId!);
        var dbInstitutionsDict = allInstitutionsInDb.ToDictionary(bi => bi.ExternalId!);

        var removedInstitutions = allInstitutionsInDb
            .Where(db => !incomingInstitutionsDict.ContainsKey(db.ExternalId!)).ToList();
        await DeleteOrDiscontinueBankingInstitutions(removedInstitutions, cancellationToken);

        AddOrUpdateBankingInstitutions(bankingInstitutions, dbInstitutionsDict);
    }

    private async Task DeleteOrDiscontinueBankingInstitutions(List<BankingInstitution> removedInstitutions,
        CancellationToken cancellationToken)
    {
        if (removedInstitutions.Count == 0)
            return;

        var removedIds = removedInstitutions.Select(institution => institution.Id).ToList();
        var referencedIds = await dbContext.BankAccounts
            .Where(account => removedIds.Contains(account.AssociatedInstitution!.Id))
            .Select(account => account.AssociatedInstitution!.Id)
            .Union(dbContext.AuthenticationRequests
                .Where(request => removedIds.Contains(request.Institution!.Id))
                .Select(request => request.Institution!.Id))
            .ToListAsync(cancellationToken);

        foreach (var institution in removedInstitutions)
        {
            if (referencedIds.Contains(institution.Id))
                institution.Discontinued = true;
            else
                dbContext.BankingInstitutions.Remove(institution);
        }
    }

    private void AddOrUpdateBankingInstitutions(IReadOnlyList<BankingInstitution> bankingInstitutions,
        Dictionary<string, BankingInstitution> dbInstitutionsDict)
    {
        foreach (var incoming in bankingInstitutions.DistinctBy(bi => bi.ExternalId))
        {
            if (dbInstitutionsDict.TryGetValue(incoming.ExternalId!, out var existing))
            {
                existing.Bic = incoming.Bic;
                existing.Name = incoming.Name;
                existing.LogoUri = incoming.LogoUri;
                existing.Countries = incoming.Countries;
                existing.Discontinued = false;
            }
            else
            {
                dbContext.BankingInstitutions.Add(incoming);
            }
        }
    }
}
