using RobinTTY.PersonalFinanceDashboard.Core.Models;
using RobinTTY.PersonalFinanceDashboard.Infrastructure.Repositories;
using RobinTTY.PersonalFinanceDashboard.Infrastructure.Tests.TestUtilities;
using RobinTTY.PersonalFinanceDashboard.TestUtilities;

namespace RobinTTY.PersonalFinanceDashboard.Infrastructure.Tests.Repositories;

public sealed class SpendingRepositoryTests : IDisposable
{
    private static readonly DateOnly From = new(2026, 11, 1);
    private static readonly DateOnly To = new(2026, 11, 30);

    private readonly SyncTestEnvironment _env = new();

    public void Dispose() => _env.Dispose();

    [Fact]
    public async Task GetSpendingByPayee_SumsTheOutgoingTransactionsOfEachPayee()
    {
        var account = TestData.Account(Guid.NewGuid());
        Add(account, -20m, "REWE");
        Add(account, -30m, "Kaufland");
        Add(account, -15m, "REWE");
        Add(account, 2000m, "Me");
        await _env.Seed(account);

        var spending = Assert.Single(await GetSpendingByPayee());

        Assert.Equal("EUR", spending.Currency);
        Assert.Equal(65m, spending.Total);
        Assert.Equal([("REWE", 35m, 2), ("Kaufland", 30m, 1)], spending.Payees.Select(Payee));
    }

    [Fact]
    public async Task GetSpendingByPayee_GroupsSpellingsOfAPayeeUnderTheMostFrequentOne()
    {
        var account = TestData.Account(Guid.NewGuid());
        Add(account, -10m, "IKEA");
        Add(account, -10m, " Ikea ");
        Add(account, -10m, "IKEA");
        Add(account, -5m, null);
        Add(account, -5m, "");
        await _env.Seed(account);

        var spending = Assert.Single(await GetSpendingByPayee());

        Assert.Equal([("IKEA", 30m, 3), (null, 10m, 2)], spending.Payees.Select(Payee));
    }

    [Fact]
    public async Task GetSpendingByPayee_OnlyIncludesBookedTransactionsOfTheDaysAndAccountsInAnalytics()
    {
        var account = TestData.Account(Guid.NewGuid());
        Add(account, -10m, "First day", new DateTime(2026, 11, 1));
        Add(account, -20m, "Last day", new DateTime(2026, 11, 30, 23, 59, 0));
        Add(account, -40m, "Before", new DateTime(2026, 10, 31, 23, 59, 0));
        Add(account, -80m, "After", new DateTime(2026, 12, 1));
        Add(account, -160m, "Pending", status: TransactionStatus.Pending);
        var excluded = TestData.Account(Guid.NewGuid());
        excluded.IncludeInAnalytics = false;
        Add(excluded, -320m, "Excluded");
        await _env.Seed(account, excluded);

        var spending = Assert.Single(await GetSpendingByPayee());

        Assert.Equal(["Last day", "First day"], spending.Payees.Select(payee => payee.Payee));
    }

    [Fact]
    public async Task GetSpendingByPayee_UsesTheBookingDateOfTransactionsWithoutValueDate()
    {
        var account = TestData.Account(Guid.NewGuid());
        Add(account, -10m, "In period");
        Add(account, -20m, "Before");
        foreach (var transaction in account.Transactions)
            transaction.ValueDate = null;
        account.Transactions[0].BookingDate = new DateTime(2026, 11, 15);
        account.Transactions[1].BookingDate = new DateTime(2026, 10, 15);
        await _env.Seed(account);

        var spending = Assert.Single(await GetSpendingByPayee());

        Assert.Equal(["In period"], spending.Payees.Select(payee => payee.Payee));
    }

    [Fact]
    public async Task GetSpendingByPayee_ReturnsOneResultPerCurrency()
    {
        var account = TestData.Account(Guid.NewGuid());
        Add(account, -100m, "Hotel", currency: "USD");
        Add(account, -10m, "REWE");
        Add(account, -10m, "REWE");
        await _env.Seed(account);

        var spending = await GetSpendingByPayee();

        Assert.Equal([("EUR", 20m), ("USD", 100m)], spending.Select(entry => (entry.Currency, entry.Total)));
    }

    [Fact]
    public async Task GetPayeeTransactions_ReturnsTheTransactionsCountedForThePayee()
    {
        var account = TestData.Account(Guid.NewGuid());
        Add(account, -20m, "IKEA", new DateTime(2026, 11, 5));
        Add(account, -10m, " ikea ", new DateTime(2026, 11, 20));
        Add(account, 30m, "IKEA");
        Add(account, -40m, "IKEA", new DateTime(2026, 10, 31));
        Add(account, -50m, "IKEA", currency: "USD");
        Add(account, -60m, "REWE");
        await _env.Seed(account);

        var transactions = await GetPayeeTransactions("IKEA");

        Assert.Equal([-10m, -20m], transactions.Select(transaction => transaction.Amount));
        Assert.All(transactions, transaction => Assert.Equal(account.Id, transaction.BankAccount?.Id));
    }

    [Fact]
    public async Task GetPayeeTransactions_WithoutPayee_ReturnsTheTransactionsWithoutPayee()
    {
        var account = TestData.Account(Guid.NewGuid());
        Add(account, -10m, null);
        Add(account, -20m, "  ");
        Add(account, -30m, "REWE");
        await _env.Seed(account);

        var transactions = await GetPayeeTransactions(null);

        Assert.Equal([-10m, -20m], transactions.Select(transaction => transaction.Amount).Order().Reverse());
    }

    private async Task<List<Transaction>> GetPayeeTransactions(string? payee)
    {
        await using var dbContext = _env.CreateDbContext();
        return await new SpendingRepository(dbContext)
            .GetPayeeTransactions(From, To, "EUR", payee, TestContext.Current.CancellationToken);
    }

    private async Task<List<SpendingByPayee>> GetSpendingByPayee()
    {
        await using var dbContext = _env.CreateDbContext();
        return await new SpendingRepository(dbContext)
            .GetSpendingByPayee(From, To, TestContext.Current.CancellationToken);
    }

    private static void Add(BankAccount account, decimal amount, string? payee, DateTime? valueDate = null,
        TransactionStatus status = TransactionStatus.Booked, string currency = "EUR") =>
        account.Transactions.Add(TestData.Transaction(Guid.NewGuid(), account, amount,
            valueDate: valueDate ?? new DateTime(2026, 11, 10), status: status, payee: payee, currency: currency));

    private static (string? Payee, decimal Amount, int TransactionCount) Payee(PayeeSpending payee) =>
        (payee.Payee, payee.Amount, payee.TransactionCount);
}
