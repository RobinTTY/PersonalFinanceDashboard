using Microsoft.EntityFrameworkCore;
using RobinTTY.PersonalFinanceDashboard.Core.Models;
using RobinTTY.PersonalFinanceDashboard.Infrastructure.Tests.TestUtilities;
using RobinTTY.PersonalFinanceDashboard.TestUtilities;
using static RobinTTY.PersonalFinanceDashboard.TestUtilities.GoCardlessJson;

namespace RobinTTY.PersonalFinanceDashboard.Infrastructure.Tests.DataSynchronization;

public sealed class BankAccountSyncHandlerTests : IDisposable
{
    private static readonly Guid AccountId = Guid.Parse("a1000000-0000-0000-0000-000000000001");
    private static readonly Guid OtherAccountId = Guid.Parse("a2000000-0000-0000-0000-000000000002");
    private const string InstitutionId = "TESTBANK_TESTDEFF";

    private readonly SyncTestEnvironment _env = new();

    public void Dispose() => _env.Dispose();

    [Fact]
    public async Task AccountWithKnownCurrency_OnlyTheBalanceIsFetched()
    {
        await _env.Seed(TestData.Request(Guid.NewGuid(), _env.UtcNow.AddDays(-1),
            TestData.Account(AccountId, currency: "EUR", balance: 10m)));
        _env.GoCardless.Respond(BalancesPath(AccountId), Balances(123.45m));

        Assert.True((await _env.SyncBankAccounts()).Succeeded);

        Assert.Equal(123.45m, (await GetAccount()).Balance);
        Assert.Equal(0, _env.GoCardless.RequestCount(DetailsPath(AccountId)));
    }

    [Fact]
    public async Task AccountWithoutCurrency_GetsItsDetailsAndTheExistingInstitution()
    {
        await _env.Seed(TestData.Institution(InstitutionId),
            TestData.Request(Guid.NewGuid(), _env.UtcNow.AddDays(-1), TestData.Account(AccountId, currency: null)));
        _env.GoCardless.Respond(BalancesPath(AccountId), Balances(50m));
        _env.GoCardless.Respond(AccountPath(AccountId), Account(AccountId, InstitutionId));
        _env.GoCardless.Respond(DetailsPath(AccountId), Details(AccountId, "EUR", "Giro account"));

        Assert.True((await _env.SyncBankAccounts()).Succeeded);

        var account = await GetAccount();
        Assert.Equal("EUR", account.Currency);
        Assert.Equal("Giro account", account.ProviderName);
        Assert.Equal(InstitutionId, account.AssociatedInstitution?.ExternalId);

        await using var dbContext = _env.CreateDbContext();
        Assert.Equal(1, await dbContext.BankingInstitutions.CountAsync(i => i.ExternalId == InstitutionId));
    }

    [Fact]
    public async Task RenamedAccount_KeepsItsNameWhenItsDetailsAreFetched()
    {
        var renamed = TestData.Account(AccountId, currency: null);
        renamed.Name = "Household";
        renamed.Description = "Shared expenses";
        await _env.Seed(TestData.Institution(InstitutionId),
            TestData.Request(Guid.NewGuid(), _env.UtcNow.AddDays(-1), renamed));
        _env.GoCardless.Respond(BalancesPath(AccountId), Balances(50m));
        _env.GoCardless.Respond(AccountPath(AccountId), Account(AccountId, InstitutionId));
        _env.GoCardless.Respond(DetailsPath(AccountId), Details(AccountId, "EUR", "Giro account"));

        Assert.True((await _env.SyncBankAccounts()).Succeeded);

        var account = await GetAccount();
        Assert.Equal("Household", account.Name);
        Assert.Equal("Shared expenses", account.Description);
        Assert.Equal("Giro account", account.ProviderName);
    }

    [Fact]
    public async Task AccountOfTwoActiveAuthRequests_IsFetchedOnce()
    {
        // E.g. after renewing the consent for a bank
        var account = TestData.Account(AccountId);
        await _env.Seed(TestData.Request(Guid.NewGuid(), _env.UtcNow.AddDays(-30), account),
            TestData.Request(Guid.NewGuid(), _env.UtcNow.AddDays(-1), account));
        _env.GoCardless.Respond(BalancesPath(AccountId), Balances(50m));

        Assert.True((await _env.SyncBankAccounts()).Succeeded);

        Assert.Equal(1, _env.GoCardless.RequestCount(BalancesPath(AccountId)));
    }

    [Fact]
    public async Task AccountsOfAuthRequestsOlderThan90Days_AreNotFetched()
    {
        await _env.Seed(TestData.Request(Guid.NewGuid(), _env.UtcNow.AddDays(-91), TestData.Account(AccountId)));

        Assert.True((await _env.SyncBankAccounts()).Succeeded);

        Assert.Equal(0, _env.GoCardless.RequestCount(BalancesPath(AccountId)));
    }

    [Fact]
    public async Task FailedAccount_IsOnlyRetriedAfterADelay()
    {
        // No response is configured for the other account, so its request fails
        await _env.Seed(TestData.Request(Guid.NewGuid(), _env.UtcNow.AddDays(-1),
            TestData.Account(AccountId, currency: "EUR"), TestData.Account(OtherAccountId, currency: "EUR")));
        _env.GoCardless.Respond(BalancesPath(AccountId), Balances(50m));

        await _env.SyncBankAccounts();
        await _env.SyncBankAccounts();
        Assert.Equal(1, _env.GoCardless.RequestCount(BalancesPath(OtherAccountId)));

        // The failure is recorded for the account that failed, not the one that succeeded
        var failed =
            await _env.GetRetrievalMetadata(ThirdPartyDataType.BankAccounts, await GetAccountId(OtherAccountId));
        Assert.Equal(1, failed.ConsecutiveFailures);
        var succeeded = await _env.GetRetrievalMetadata(ThirdPartyDataType.BankAccounts, await GetAccountId(AccountId));
        Assert.Equal(0, succeeded.ConsecutiveFailures);

        _env.Time.Advance(TimeSpan.FromHours(1));
        await _env.SyncBankAccounts();
        Assert.Equal(2, _env.GoCardless.RequestCount(BalancesPath(OtherAccountId)));
        Assert.Equal(1, _env.GoCardless.RequestCount(BalancesPath(AccountId)));
    }

    [Fact]
    public async Task ManualAccount_IsNotFetched()
    {
        var account = TestData.ManualAccount();
        await _env.Seed(account);

        Assert.True((await _env.SyncBankAccounts(account.Id, force: true)).Succeeded);

        Assert.Equal(0, _env.GoCardless.TotalRequestCount);
    }

    private async Task<Guid> GetAccountId(Guid accountExternalId)
    {
        await using var dbContext = _env.CreateDbContext();
        var account = await dbContext.BankAccounts.SingleAsync(account =>
            account.ExternalId == accountExternalId.ToString());
        return account.Id;
    }

    private async Task<BankAccount> GetAccount()
    {
        await using var dbContext = _env.CreateDbContext();
        return await dbContext.BankAccounts
            .Include(account => account.AssociatedInstitution)
            .SingleAsync(account => account.ExternalId == AccountId.ToString());
    }
}
