using Microsoft.EntityFrameworkCore;
using RobinTTY.PersonalFinanceDashboard.Core.DataProviders;
using RobinTTY.PersonalFinanceDashboard.Core.Models;
using RobinTTY.PersonalFinanceDashboard.Infrastructure.Services.DataSynchronization;
using RobinTTY.PersonalFinanceDashboard.Infrastructure.Tests.TestUtilities;
using RobinTTY.PersonalFinanceDashboard.TestUtilities;
using RobinTTY.PersonalFinanceDashboard.ThirdPartyDataProviders;

namespace RobinTTY.PersonalFinanceDashboard.Infrastructure.Tests.DataSynchronization;

public sealed class TransactionSyncHandlerTests : IDisposable
{
    private static readonly Guid AccountId = Guid.Parse("a1000000-0000-0000-0000-000000000001");
    private static readonly Guid OtherAccountId = Guid.Parse("a2000000-0000-0000-0000-000000000002");
    private static readonly Guid TransactionId = Guid.Parse("70000000-0000-0000-0000-000000000001");
    private static readonly Guid OtherTransactionId = Guid.Parse("70000000-0000-0000-0000-000000000002");

    private readonly SyncTestEnvironment _env = new(useFakeProvider: true);

    public void Dispose() => _env.Dispose();

    [Fact]
    public async Task NewTransactions_AreAddedToTheirAccount()
    {
        await SeedAccountsWithActiveRequest(AccountId);
        _env.Provider.RespondTransactions(AccountId, (TransactionId, -10m), (OtherTransactionId, 25m));

        Assert.True((await _env.SyncTransactions()).Succeeded);

        var transactions = await GetTransactions(AccountId);
        Assert.Equal([-10m, 25m], transactions.Select(t => t.Amount).Order());
    }

    [Fact]
    public async Task SyncedAgain_ExistingTransactionsAreUpdatedInsteadOfDuplicated()
    {
        await SeedAccountsWithActiveRequest(AccountId);
        _env.Provider.RespondTransactions(AccountId, (TransactionId, -10m));
        await _env.SyncTransactions();

        _env.Provider.RespondTransactions(AccountId, (TransactionId, -12m), (OtherTransactionId, 5m));
        await _env.SyncTransactions(force: true);

        var transactions = await GetTransactions(AccountId);
        Assert.Equal(2, transactions.Count);
        Assert.Equal(-12m, transactions.Single(t => t.ExternalId == TransactionId.ToString()).Amount);
    }

    [Fact]
    public async Task SyncedAgain_UserEnteredCategoryAndNotesAreKept()
    {
        var account = TestData.Account(AccountId);
        await _env.Seed(TestData.Request(Guid.NewGuid(), _env.UtcNow.AddDays(-1), account),
            TestData.Transaction(TransactionId, account, -10m, category: "Groceries", notes: "Weekly shopping"));
        _env.Provider.RespondTransactions(AccountId, (TransactionId, -11m));

        await _env.SyncTransactions();

        var transaction = (await GetTransactions(AccountId)).Single();
        Assert.Equal(-11m, transaction.Amount);
        Assert.Equal("Groceries", transaction.Category);
        Assert.Equal("Weekly shopping", transaction.Notes);
    }

    [Fact]
    public async Task PendingTransaction_IsReplacedByTheBookedOne()
    {
        // Banks usually assign booked transactions a new id
        await SeedAccountsWithActiveRequest(AccountId);
        _env.Provider.RespondTransactionsWithStatus(AccountId, (TransactionId, -10m, TransactionStatus.Pending));
        await _env.SyncTransactions();
        Assert.Equal(TransactionStatus.Pending, (await GetTransactions(AccountId)).Single().Status);

        _env.Provider.RespondTransactionsWithStatus(AccountId, (OtherTransactionId, -10m, TransactionStatus.Booked));
        await _env.SyncTransactions(force: true);

        var transaction = (await GetTransactions(AccountId)).Single();
        Assert.Equal(OtherTransactionId.ToString(), transaction.ExternalId);
        Assert.Equal(TransactionStatus.Booked, transaction.Status);
    }

    [Fact]
    public async Task PendingTransactionBookedUnderTheSameId_KeepsItsCategory()
    {
        var account = TestData.Account(AccountId);
        await _env.Seed(TestData.Request(Guid.NewGuid(), _env.UtcNow.AddDays(-1), account),
            TestData.Transaction(TransactionId, account, -10m, category: "Groceries",
                status: TransactionStatus.Pending));
        _env.Provider.RespondTransactions(AccountId, (TransactionId, -10m));

        await _env.SyncTransactions();

        var transaction = (await GetTransactions(AccountId)).Single();
        Assert.Equal(TransactionStatus.Booked, transaction.Status);
        Assert.Equal("Groceries", transaction.Category);
    }

    [Fact]
    public async Task BookedTransactionReplacingAPendingOne_TakesOverItsCategoryAndNotes()
    {
        var account = TestData.Account(AccountId);
        await _env.Seed(TestData.Request(Guid.NewGuid(), _env.UtcNow.AddDays(-1), account),
            TestData.Transaction(TransactionId, account, -10m, category: "Groceries", notes: "Weekly shopping",
                valueDate: new DateTime(2026, 11, 8), status: TransactionStatus.Pending, payee: "REWE"));
        RespondTransactions(Fetched(OtherTransactionId, -10m, new DateTime(2026, 11, 10), "REWE"));

        await _env.SyncTransactions();

        var transaction = (await GetTransactions(AccountId)).Single();
        Assert.Equal(OtherTransactionId.ToString(), transaction.ExternalId);
        Assert.Equal("Groceries", transaction.Category);
        Assert.Equal("Weekly shopping", transaction.Notes);
    }

    [Fact]
    public async Task BookedTransactionReplacingAPendingOne_IsMatchedByAmountCounterpartyAndDate()
    {
        var account = TestData.Account(AccountId);
        await _env.Seed(TestData.Request(Guid.NewGuid(), _env.UtcNow.AddDays(-1), account),
            TestData.Transaction(TransactionId, account, -10m, category: "Groceries",
                valueDate: new DateTime(2026, 11, 8), status: TransactionStatus.Pending, payee: "REWE"));
        var differentAmount = Guid.NewGuid();
        var differentPayee = Guid.NewGuid();
        var tooLate = Guid.NewGuid();
        RespondTransactions(Fetched(differentAmount, -11m, new DateTime(2026, 11, 9), "REWE"),
            Fetched(differentPayee, -10m, new DateTime(2026, 11, 9), "Kaufland"),
            Fetched(tooLate, -10m, new DateTime(2026, 11, 30), "REWE"),
            Fetched(OtherTransactionId, -10m, new DateTime(2026, 11, 12), "REWE"));

        await _env.SyncTransactions();

        var categorized = (await GetTransactions(AccountId)).Where(t => t.Category != null);
        Assert.Equal(OtherTransactionId.ToString(), Assert.Single(categorized).ExternalId);
    }

    [Fact]
    public async Task FailedSave_KeepsThePendingTransactionsAndRetriesTheAccount()
    {
        var account = TestData.Account(AccountId);
        await _env.Seed(TestData.Request(Guid.NewGuid(), _env.UtcNow.AddDays(-1), account),
            TestData.Transaction(TransactionId, account, -10m, status: TransactionStatus.Pending));
        var invalid = Fetched(OtherTransactionId, -10m, new DateTime(2026, 11, 10), "REWE");
        invalid.Currency = null!;
        RespondTransactions(invalid);

        await Assert.ThrowsAnyAsync<DbUpdateException>(() => _env.SyncTransactions());

        Assert.Equal(TransactionId.ToString(), (await GetTransactions(AccountId)).Single().ExternalId);
        RespondTransactions(Fetched(OtherTransactionId, -10m, new DateTime(2026, 11, 10), "REWE"));
        await _env.SyncTransactions();
        Assert.Equal(OtherTransactionId.ToString(), (await GetTransactions(AccountId)).Single().ExternalId);
    }

    [Fact]
    public async Task FailedRequest_KeepsThePendingTransactions()
    {
        // No response is configured, so the request fails
        var account = TestData.Account(AccountId);
        await _env.Seed(TestData.Request(Guid.NewGuid(), _env.UtcNow.AddDays(-1), account),
            TestData.Transaction(TransactionId, account, -10m, status: TransactionStatus.Pending));

        await _env.SyncTransactions();

        Assert.Single(await GetTransactions(AccountId));
    }

    [Fact]
    public async Task SameExternalIdInTwoAccounts_CreatesATransactionForEachAccount()
    {
        // External ids are only unique per account
        await SeedAccountsWithActiveRequest(AccountId, OtherAccountId);
        _env.Provider.RespondTransactions(AccountId, (TransactionId, -10m));
        _env.Provider.RespondTransactions(OtherAccountId, (TransactionId, -20m));

        await _env.SyncTransactions();

        Assert.Equal(-10m, (await GetTransactions(AccountId)).Single().Amount);
        Assert.Equal(-20m, (await GetTransactions(OtherAccountId)).Single().Amount);
    }

    [Fact]
    public async Task FreshTransactions_AreOnlyFetchedAgainAfterOneDay()
    {
        await SeedAccountsWithActiveRequest(AccountId);
        _env.Provider.RespondTransactions(AccountId, (TransactionId, -10m));

        await _env.SyncTransactions();
        await _env.SyncTransactions();
        Assert.Equal(1, TransactionRequests(AccountId));

        _env.Time.Advance(TimeSpan.FromDays(1));
        await _env.SyncTransactions();
        Assert.Equal(2, TransactionRequests(AccountId));
    }

    [Fact]
    public async Task ConfiguredInterval_DeterminesWhenTransactionsAreFetchedAgain()
    {
        _env.RetrievalConfiguration.TransactionsInterval = TimeSpan.FromHours(6);
        await SeedAccountsWithActiveRequest(AccountId);
        _env.Provider.RespondTransactions(AccountId, (TransactionId, -10m));

        await _env.SyncTransactions();
        _env.Time.Advance(TimeSpan.FromHours(6));
        await _env.SyncTransactions();

        Assert.Equal(2, TransactionRequests(AccountId));
    }

    [Fact]
    public async Task AccountsOfAuthRequestsOlderThan90Days_AreNotSynced()
    {
        await _env.Seed(TestData.Request(Guid.NewGuid(), _env.UtcNow.AddDays(-91), TestData.Account(AccountId)));

        Assert.True((await _env.SyncTransactions()).Succeeded);

        Assert.Equal(0, TransactionRequests(AccountId));
    }

    [Fact]
    public async Task AccountsOfRequestsPastTheirAccessValidity_AreNotSynced()
    {
        var expired = TestData.Request(Guid.NewGuid(), _env.UtcNow.AddDays(-31), TestData.Account(AccountId));
        expired.AccessValidForDays = 30;
        var valid = TestData.Request(Guid.NewGuid(), _env.UtcNow.AddDays(-100), TestData.Account(OtherAccountId));
        valid.AccessValidForDays = 180;
        await _env.Seed(expired, valid);
        _env.Provider.RespondTransactions(OtherAccountId);

        Assert.True((await _env.SyncTransactions()).Succeeded);

        Assert.Equal(0, TransactionRequests(AccountId));
        Assert.Equal(1, TransactionRequests(OtherAccountId));
    }

    [Fact]
    public async Task FailedRequestForOneAccount_DoesNotStopTheOthers()
    {
        // No response is configured for the other account, so its request fails
        await SeedAccountsWithActiveRequest(AccountId, OtherAccountId);
        _env.Provider.RespondTransactions(AccountId, (TransactionId, -10m));

        Assert.Equal(new SynchronizationResult(Retrieved: 1, Failed: 1), await _env.SyncTransactions());

        Assert.Single(await GetTransactions(AccountId));
        Assert.Empty(await GetTransactions(OtherAccountId));
    }

    [Fact]
    public async Task AccountsThatAreNotDue_AreCountedAsSkipped()
    {
        await SeedAccountsWithActiveRequest(AccountId);
        _env.Provider.RespondTransactions(AccountId, (TransactionId, -10m));

        var first = await _env.SyncTransactions();
        var second = await _env.SyncTransactions();

        Assert.Equal(SynchronizationResult.OneRetrieved, first);
        Assert.Equal(SynchronizationResult.OneSkipped, second);
    }

    [Fact]
    public async Task FailedRequest_IsRetriedWithAnIncreasingDelay()
    {
        await SeedAccountsWithActiveRequest(AccountId);

        await _env.SyncTransactions();
        await _env.SyncTransactions();
        Assert.Equal(1, TransactionRequests(AccountId));

        // The first retry happens after an hour, the second one two hours later
        _env.Time.Advance(TimeSpan.FromMinutes(59));
        await _env.SyncTransactions();
        Assert.Equal(1, TransactionRequests(AccountId));

        _env.Time.Advance(TimeSpan.FromMinutes(1));
        await _env.SyncTransactions();
        Assert.Equal(2, TransactionRequests(AccountId));

        _env.Time.Advance(TimeSpan.FromHours(1));
        await _env.SyncTransactions();
        Assert.Equal(2, TransactionRequests(AccountId));

        _env.Time.Advance(TimeSpan.FromHours(1));
        await _env.SyncTransactions();
        Assert.Equal(3, TransactionRequests(AccountId));
    }

    [Fact]
    public async Task FailedRequest_IsRecordedUntilARetrySucceeds()
    {
        await SeedAccountsWithActiveRequest(AccountId);
        var accountId = await GetAccountId(AccountId);

        await _env.SyncTransactions();

        var failed = await _env.GetRetrievalMetadata(ThirdPartyDataType.Transactions, accountId);
        Assert.Equal(1, failed.ConsecutiveFailures);
        Assert.Contains("Not found", failed.LastError);
        Assert.Equal(_env.UtcNow.AddHours(1), failed.NextRetryTime);

        _env.Time.Advance(TimeSpan.FromHours(1));
        _env.Provider.RespondTransactions(AccountId, (TransactionId, -10m));
        await _env.SyncTransactions();

        var succeeded = await _env.GetRetrievalMetadata(ThirdPartyDataType.Transactions, accountId);
        Assert.Equal(0, succeeded.ConsecutiveFailures);
        Assert.Null(succeeded.LastError);
        Assert.Null(succeeded.NextRetryTime);
        Assert.Equal(_env.UtcNow, succeeded.LastRetrievalTime);
    }

    [Fact]
    public async Task RateLimitedRequest_IsRetriedOnceTheRateLimitResets()
    {
        await SeedAccountsWithActiveRequest(AccountId);
        _env.Provider.Fail(nameof(IBankDataProvider.GetTransactions), AccountId.ToExternalId(),
            new ThirdPartyError("Rate limit exceeded", RetryAfter: TimeSpan.FromHours(3)));

        await _env.SyncTransactions();
        _env.Time.Advance(TimeSpan.FromHours(2));
        await _env.SyncTransactions();
        Assert.Equal(1, TransactionRequests(AccountId));

        _env.Time.Advance(TimeSpan.FromHours(1));
        await _env.SyncTransactions();
        Assert.Equal(2, TransactionRequests(AccountId));
    }

    [Fact]
    public async Task ForcedSync_IgnoresTheRetryDelay()
    {
        await SeedAccountsWithActiveRequest(AccountId);

        await _env.SyncTransactions();
        await _env.SyncTransactions(force: true);

        Assert.Equal(2, TransactionRequests(AccountId));
    }

    [Fact]
    public async Task ManualAccount_IsNotSynced()
    {
        var account = TestData.ManualAccount();
        await _env.Seed(account);

        Assert.True((await _env.SyncTransactions(force: true)).Succeeded);

        Assert.Equal(0, _env.Provider.TotalCallCount);
    }

    private int TransactionRequests(Guid accountExternalId) =>
        _env.Provider.CallCount(nameof(IBankDataProvider.GetTransactions), accountExternalId.ToExternalId());

    [Theory]
    [InlineData(1)]
    [InlineData(3)]
    public async Task RetrievalMetadata_IsQueriedOnceForAllAccounts(int accountCount)
    {
        var accountIds = Enumerable.Range(0, accountCount).Select(_ => Guid.NewGuid()).ToArray();
        await SeedAccountsWithActiveRequest(accountIds);
        foreach (var accountId in accountIds)
            _env.Provider.RespondTransactions(accountId, (Guid.NewGuid(), -10m));
        _env.Commands.Clear();

        await _env.SyncTransactions();

        // Once to check which accounts are due, then once per account to update its record with its transactions
        Assert.Equal(1 + accountCount, _env.Commands.Queries.Count(query =>
            query.StartsWith("SELECT", StringComparison.Ordinal) &&
            query.Contains("\"ThirdPartyDataRetrievalMetadata\"", StringComparison.Ordinal)));
    }

    private void RespondTransactions(params Transaction[] transactions) =>
        _env.Provider.Respond(nameof(IBankDataProvider.GetTransactions), AccountId.ToExternalId(),
            IReadOnlyList<Transaction> () => transactions);

    private static Transaction Fetched(Guid id, decimal amount, DateTime valueDate, string payee) =>
        TestData.Transaction(id, new BankAccount(DataSource.GoCardless, AccountId.ToExternalId()), amount,
            valueDate: valueDate, payee: payee);

    private Task SeedAccountsWithActiveRequest(params Guid[] accountIds) =>
        _env.Seed(TestData.Request(Guid.NewGuid(), _env.UtcNow.AddDays(-1),
            accountIds.Select(id => TestData.Account(id)).ToArray()));

    private async Task<Guid> GetAccountId(Guid accountExternalId)
    {
        await using var dbContext = _env.CreateDbContext();
        var account = await dbContext.BankAccounts.SingleAsync(account =>
            account.ExternalId == accountExternalId.ToString());
        return account.Id;
    }

    private async Task<List<Transaction>> GetTransactions(Guid accountExternalId)
    {
        await using var dbContext = _env.CreateDbContext();
        return await dbContext.Transactions
            .Where(transaction => transaction.BankAccount!.ExternalId == accountExternalId.ToString())
            .ToListAsync();
    }
}
