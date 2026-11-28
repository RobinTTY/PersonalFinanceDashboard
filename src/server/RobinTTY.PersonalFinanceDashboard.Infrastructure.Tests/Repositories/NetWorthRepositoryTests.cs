using RobinTTY.PersonalFinanceDashboard.Core.Models;
using RobinTTY.PersonalFinanceDashboard.Infrastructure.Repositories;
using RobinTTY.PersonalFinanceDashboard.Infrastructure.Tests.TestUtilities;
using RobinTTY.PersonalFinanceDashboard.TestUtilities;

namespace RobinTTY.PersonalFinanceDashboard.Infrastructure.Tests.Repositories;

public sealed class NetWorthRepositoryTests : IDisposable
{
    private readonly SyncTestEnvironment _env = new();

    // The environment's clock is at 2026-11-13
    private static readonly DateOnly Today = new(2026, 11, 13);

    public void Dispose() => _env.Dispose();

    [Fact]
    public async Task GetNetWorthHistory_CalculatesPastBalancesFromTheTransactionsSince()
    {
        await _env.Seed(Account("EUR", 1000m, (new DateTime(2026, 11, 1), 100m), (new DateTime(2026, 11, 5), -50m),
            (new DateTime(2026, 11, 10), 200m)));

        var series = Assert.Single(await GetNetWorthHistory());

        Assert.Equal("EUR", series.Currency);
        Assert.Equal(new DateOnly(2026, 11, 1), series.Points[0].Date);
        Assert.Equal(Today, series.Points[^1].Date);
        Assert.Equal(13, series.Points.Count);
        Assert.Equal(850m, ValueAt(series, 2026, 11, 1));
        Assert.Equal(850m, ValueAt(series, 2026, 11, 4));
        Assert.Equal(800m, ValueAt(series, 2026, 11, 5));
        Assert.Equal(800m, ValueAt(series, 2026, 11, 9));
        Assert.Equal(1000m, ValueAt(series, 2026, 11, 10));
        Assert.Equal(1000m, ValueAt(series, 2026, 11, 13));
    }

    [Fact]
    public async Task GetNetWorthHistory_IgnoresPendingTransactionsAndAccountsExcludedFromAnalytics()
    {
        var account = Account("EUR", 1000m, (new DateTime(2026, 11, 10), -50m));
        account.Transactions.Add(TestData.Transaction(Guid.NewGuid(), account, -30m,
            valueDate: new DateTime(2026, 11, 12), status: TransactionStatus.Pending));
        var excluded = Account("EUR", 500m, (new DateTime(2026, 11, 1), 20m));
        excluded.IncludeInAnalytics = false;
        await _env.Seed(account, excluded);

        var series = Assert.Single(await GetNetWorthHistory());

        Assert.Equal(new DateOnly(2026, 11, 10), series.Points[0].Date);
        Assert.All(series.Points, point => Assert.Equal(1000m, point.Value));
    }

    [Fact]
    public async Task GetNetWorthHistory_ReturnsOneSeriesPerCurrency()
    {
        await _env.Seed(Account("USD", 10m), Account("EUR", 100m, (new DateTime(2026, 11, 12), 30m)),
            Account("EUR", 200m), Account(null, 5m));

        var history = await GetNetWorthHistory();

        Assert.Equal(["EUR", null, "USD"], history.Select(series => series.Currency));
        Assert.Equal([300m, 300m], history[0].Points.Select(point => point.Value));
        Assert.Equal([5m], history[1].Points.Select(point => point.Value));
        Assert.Equal([10m], history[2].Points.Select(point => point.Value));
    }

    [Fact]
    public async Task GetNetWorthHistory_SpansAtMostAYear()
    {
        await _env.Seed(Account("EUR", 1000m, (new DateTime(2024, 1, 1), 100m), (new DateTime(2026, 1, 1), 50m)));

        var series = Assert.Single(await GetNetWorthHistory());

        Assert.Equal(NetWorthRepository.MaxDays, series.Points.Count);
        Assert.Equal(Today.AddDays(-(NetWorthRepository.MaxDays - 1)), series.Points[0].Date);
        Assert.Equal(950m, series.Points[0].Value);
    }

    [Fact]
    public async Task GetNetWorthHistory_CountsFutureValueDatesAsToday()
    {
        // Booked transactions are already part of the balance
        await _env.Seed(Account("EUR", 1000m, (new DateTime(2026, 11, 20), -100m)));

        var series = Assert.Single(await GetNetWorthHistory());

        var point = Assert.Single(series.Points);
        Assert.Equal(Today, point.Date);
        Assert.Equal(1000m, point.Value);
    }

    private async Task<List<NetWorthSeries>> GetNetWorthHistory()
    {
        await using var dbContext = _env.CreateDbContext();
        return await new NetWorthRepository(dbContext, _env.Time)
            .GetNetWorthHistory(TestContext.Current.CancellationToken);
    }

    private static decimal ValueAt(NetWorthSeries series, int year, int month, int day) =>
        series.Points.Single(point => point.Date == new DateOnly(year, month, day)).Value;

    private static BankAccount Account(string? currency, decimal balance,
        params (DateTime ValueDate, decimal Amount)[] transactions)
    {
        var account = TestData.Account(Guid.NewGuid(), currency, balance);
        account.Transactions.AddRange(transactions.Select(transaction =>
            TestData.Transaction(Guid.NewGuid(), account, transaction.Amount, valueDate: transaction.ValueDate)));
        return account;
    }
}
