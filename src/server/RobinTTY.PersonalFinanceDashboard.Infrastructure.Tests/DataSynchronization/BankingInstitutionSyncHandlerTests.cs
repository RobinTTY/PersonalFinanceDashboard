using Microsoft.EntityFrameworkCore;
using RobinTTY.PersonalFinanceDashboard.Core.Models;
using RobinTTY.PersonalFinanceDashboard.Infrastructure.Services.DataSynchronization;
using RobinTTY.PersonalFinanceDashboard.Infrastructure.Tests.TestUtilities;
using RobinTTY.PersonalFinanceDashboard.TestUtilities;
using static RobinTTY.PersonalFinanceDashboard.TestUtilities.GoCardlessJson;

namespace RobinTTY.PersonalFinanceDashboard.Infrastructure.Tests.DataSynchronization;

public sealed class BankingInstitutionSyncHandlerTests : IDisposable
{
    private readonly SyncTestEnvironment _env = new();

    public void Dispose() => _env.Dispose();

    [Fact]
    public async Task EmptyDatabase_AllInstitutionsAreAdded()
    {
        _env.GoCardless.Respond(InstitutionsPath, Institutions(("BANK_A", "Bank A"), ("BANK_B", "Bank B")));

        Assert.True((await _env.SyncBankingInstitutions()).Succeeded);

        Assert.Equal(["BANK_A", "BANK_B"], (await GetInstitutions()).Select(i => i.ExternalId).Order());
    }

    [Fact]
    public async Task ExistingInstitutions_AreUpdatedAddedAndRemoved()
    {
        await _env.Seed(TestData.Institution("BANK_A"), TestData.Institution("BANK_OLD"));
        _env.GoCardless.Respond(InstitutionsPath, Institutions(("BANK_A", "Renamed Bank A"), ("BANK_NEW", "New Bank")));

        await _env.SyncBankingInstitutions();

        var institutions = await GetInstitutions();
        Assert.Equal(["BANK_A", "BANK_NEW"], institutions.Select(i => i.ExternalId).Order());
        Assert.Equal("Renamed Bank A", institutions.Single(i => i.ExternalId == "BANK_A").Name);
    }

    [Fact]
    public async Task ManuallyCreatedInstitutions_AreKept()
    {
        await _env.Seed(TestData.Institution("BANK_A"), TestData.ManualInstitution());
        _env.GoCardless.Respond(InstitutionsPath, Institutions(("BANK_A", "Bank A")));

        await _env.SyncBankingInstitutions();

        Assert.Contains(await GetInstitutions(), institution => institution.Source == DataSource.Manual);
    }

    [Fact]
    public async Task RemovedInstitutionOfAnAccount_IsKeptAsDiscontinued()
    {
        var account = TestData.Account(Guid.NewGuid());
        account.AssociatedInstitution = TestData.Institution("BANK_OLD");
        await _env.Seed(TestData.Institution("BANK_A"), account);
        _env.GoCardless.Respond(InstitutionsPath, Institutions(("BANK_A", "Bank A")));

        Assert.True((await _env.SyncBankingInstitutions()).Succeeded);

        await using var dbContext = _env.CreateDbContext();
        var storedAccount = await dbContext.BankAccounts.Include(a => a.AssociatedInstitution).SingleAsync();
        Assert.Equal("BANK_OLD", storedAccount.AssociatedInstitution?.ExternalId);
        Assert.True(storedAccount.AssociatedInstitution?.Discontinued);
        Assert.False((await GetInstitutions()).Single(i => i.ExternalId == "BANK_A").Discontinued);
    }

    [Fact]
    public async Task RemovedInstitutionOfAConnection_IsKeptAsDiscontinued()
    {
        var request = TestData.Request(Guid.NewGuid(), _env.UtcNow);
        request.Institution = TestData.Institution("BANK_OLD");
        await _env.Seed(TestData.Institution("BANK_A"), request);
        _env.GoCardless.Respond(InstitutionsPath, Institutions(("BANK_A", "Bank A")));

        await _env.SyncBankingInstitutions();

        Assert.True((await GetInstitutions()).Single(i => i.ExternalId == "BANK_OLD").Discontinued);
    }

    [Fact]
    public async Task DiscontinuedInstitution_IsRestoredOnceListedAgain()
    {
        var account = TestData.Account(Guid.NewGuid());
        account.AssociatedInstitution = TestData.Institution("BANK_OLD");
        account.AssociatedInstitution.Discontinued = true;
        await _env.Seed(account);
        _env.GoCardless.Respond(InstitutionsPath, Institutions(("BANK_OLD", "Bank Old")));

        await _env.SyncBankingInstitutions();

        Assert.False(Assert.Single(await GetInstitutions()).Discontinued);
    }

    [Fact]
    public async Task FreshInstitutions_AreOnlyFetchedAgainAfterSevenDays()
    {
        _env.GoCardless.Respond(InstitutionsPath, Institutions(("BANK_A", "Bank A")));

        await _env.SyncBankingInstitutions();
        await _env.SyncBankingInstitutions();
        Assert.Equal(1, _env.GoCardless.RequestCount(InstitutionsPath));

        _env.Time.Advance(TimeSpan.FromDays(7));
        await _env.SyncBankingInstitutions();
        Assert.Equal(2, _env.GoCardless.RequestCount(InstitutionsPath));
    }

    [Fact]
    public async Task FailedRequest_KeepsTheExistingInstitutions()
    {
        // No response is configured, so the request fails
        await _env.Seed(TestData.Institution("BANK_A"));

        Assert.Equal(SynchronizationResult.OneFailed, await _env.SyncBankingInstitutions());

        Assert.Single(await GetInstitutions());
    }

    [Fact]
    public async Task FailedRequest_IsOnlyRetriedAfterADelay()
    {
        await _env.SyncBankingInstitutions();
        await _env.SyncBankingInstitutions();
        Assert.Equal(1, _env.GoCardless.RequestCount(InstitutionsPath));

        _env.Time.Advance(TimeSpan.FromHours(1));
        await _env.SyncBankingInstitutions();
        Assert.Equal(2, _env.GoCardless.RequestCount(InstitutionsPath));
    }

    private async Task<List<BankingInstitution>> GetInstitutions()
    {
        await using var dbContext = _env.CreateDbContext();
        return await dbContext.BankingInstitutions.ToListAsync();
    }
}
