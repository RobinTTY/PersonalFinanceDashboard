using Microsoft.EntityFrameworkCore;
using RobinTTY.PersonalFinanceDashboard.Core.Models;

namespace RobinTTY.PersonalFinanceDashboard.Infrastructure.Repositories;

/// <summary>
/// Calculates the net worth of the accounts included in analytics.
/// </summary>
public class NetWorthRepository
{
    /// <summary>
    /// The most days a net worth history spans.
    /// </summary>
    public const int MaxDays = 365;

    private readonly ApplicationDbContext _dbContext;
    private readonly TimeProvider _timeProvider;

    /// <summary>
    /// Creates a new instance of <see cref="NetWorthRepository"/>.
    /// </summary>
    /// <param name="dbContext">The <see cref="ApplicationDbContext"/> to use for data retrieval.</param>
    /// <param name="timeProvider">Provides the current time.</param>
    public NetWorthRepository(ApplicationDbContext dbContext, TimeProvider timeProvider)
    {
        _dbContext = dbContext;
        _timeProvider = timeProvider;
    }

    /// <summary>
    /// Gets the combined balance at the end of each day, from the day of the earliest transaction up to today (UTC)
    /// but at most <see cref="MaxDays"/> days. As only the current balances are known, past balances are calculated
    /// by subtracting the transactions booked since. Currencies aren't converted, so there is one series per
    /// currency, the one with the most accounts first.
    /// </summary>
    /// <param name="cancellationToken">A token to signal cancellation.</param>
    /// <returns>The history of each currency.</returns>
    public async Task<List<NetWorthSeries>> GetNetWorthHistory(CancellationToken cancellationToken = default)
    {
        var today = DateOnly.FromDateTime(_timeProvider.GetUtcNow().UtcDateTime);
        var firstDay = today.AddDays(-(MaxDays - 1));
        var firstDayStart = firstDay.ToDateTime(TimeOnly.MinValue);

        var accounts = await _dbContext.BankAccounts
            .Where(account => account.IncludeInAnalytics)
            .Select(account => new { account.Currency, account.Balance })
            .ToListAsync(cancellationToken);

        // Pending transactions aren't part of the balance yet
        var transactions = _dbContext.Transactions
            .Where(transaction => transaction.Status == TransactionStatus.Booked &&
                                  transaction.BankAccount != null && transaction.BankAccount.IncludeInAnalytics)
            .Select(transaction => new
            {
                transaction.BankAccount!.Currency,
                Date = transaction.ValueDate ?? transaction.BookingDate,
                transaction.Amount
            })
            .Where(transaction => transaction.Date != null);
        var recentTransactions = await transactions
            .Where(transaction => transaction.Date >= firstDayStart)
            .ToListAsync(cancellationToken);
        var currenciesWithOlderTransactions = (await transactions
                .Where(transaction => transaction.Date < firstDayStart)
                .Select(transaction => transaction.Currency)
                .Distinct()
                .ToListAsync(cancellationToken))
            .Select(CurrencyKey)
            .ToHashSet();

        return accounts
            .GroupBy(account => CurrencyKey(account.Currency))
            .OrderByDescending(group => group.Count())
            .ThenBy(group => group.Key, StringComparer.Ordinal)
            .Select(group =>
            {
                // Booked transactions are part of the current balance, even if their value date is in the future
                var amountsByDay = recentTransactions
                    .Where(transaction => CurrencyKey(transaction.Currency) == group.Key)
                    .GroupBy(transaction => Min(DateOnly.FromDateTime(transaction.Date!.Value), today))
                    .ToDictionary(day => day.Key, day => day.Sum(transaction => transaction.Amount));
                var start = currenciesWithOlderTransactions.Contains(group.Key)
                    ? firstDay
                    : amountsByDay.Keys.DefaultIfEmpty(today).Min();

                var points = new List<NetWorthPoint>();
                var balance = group.Sum(account => account.Balance ?? 0);
                for (var day = today; day >= start; day = day.AddDays(-1))
                {
                    points.Add(new NetWorthPoint { Date = day, Value = balance });
                    balance -= amountsByDay.GetValueOrDefault(day);
                }

                points.Reverse();
                return new NetWorthSeries { Currency = group.Key == "" ? null : group.Key, Points = points };
            })
            .ToList();
    }

    private static string CurrencyKey(string? currency) => currency ?? "";

    private static DateOnly Min(DateOnly first, DateOnly second) => first < second ? first : second;
}
