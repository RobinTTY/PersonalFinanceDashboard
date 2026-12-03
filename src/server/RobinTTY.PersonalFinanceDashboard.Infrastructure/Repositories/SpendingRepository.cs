using Microsoft.EntityFrameworkCore;
using RobinTTY.PersonalFinanceDashboard.Core.Extensions;
using RobinTTY.PersonalFinanceDashboard.Core.Models;

namespace RobinTTY.PersonalFinanceDashboard.Infrastructure.Repositories;

/// <summary>
/// Calculates the spending of the accounts included in analytics.
/// </summary>
public class SpendingRepository
{
    private readonly ApplicationDbContext _dbContext;

    /// <summary>
    /// Creates a new instance of <see cref="SpendingRepository"/>.
    /// </summary>
    /// <param name="dbContext">The <see cref="ApplicationDbContext"/> to use for data retrieval.</param>
    public SpendingRepository(ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    /// <summary>
    /// Gets the money spent per payee in the booked outgoing transactions between two days (UTC). The payee is the
    /// counterparty (<see cref="TransactionExtensions.GetCounterparty"/>), told apart regardless of case and surrounding whitespace, and named by
    /// its most frequent spelling. Transfers to the user's own bank accounts aren't spending, so they're left out.
    /// Currencies aren't converted, so there is one result per currency, the one with the most transactions first.
    /// </summary>
    /// <param name="from">The first day to include.</param>
    /// <param name="to">The last day to include.</param>
    /// <param name="cancellationToken">A token to signal cancellation.</param>
    /// <returns>The spending of each currency.</returns>
    public async Task<List<SpendingByPayee>> GetSpendingByPayee(DateOnly from, DateOnly to,
        CancellationToken cancellationToken = default)
    {
        var transactions = await OutgoingTransactions(BookedTransactions(from, to), cancellationToken);

        return transactions
            .GroupBy(transaction => transaction.Currency)
            .OrderByDescending(currency => currency.Count())
            .ThenBy(currency => currency.Key, StringComparer.Ordinal)
            .Select(currency => new SpendingByPayee
            {
                Currency = currency.Key,
                Total = -currency.Sum(transaction => transaction.Amount),
                Payees = currency
                    .GroupBy(transaction => PayeeKey(transaction.GetCounterparty()))
                    .Select(payee => new PayeeSpending
                    {
                        Payee = payee.Key == ""
                            ? null
                            : DisplayName(payee.Select(transaction => transaction.GetCounterparty()!)),
                        Amount = -payee.Sum(transaction => transaction.Amount),
                        TransactionCount = payee.Count()
                    })
                    .OrderByDescending(payee => payee.Amount)
                    .ThenBy(payee => payee.Payee, StringComparer.OrdinalIgnoreCase)
                    .ToList()
            })
            .ToList();
    }

    /// <summary>
    /// Gets the booked outgoing transactions of a payee between two days (UTC), the ones counted in
    /// <see cref="GetSpendingByPayee"/>. The most recent transactions come first.
    /// </summary>
    /// <param name="from">The first day to include.</param>
    /// <param name="to">The last day to include.</param>
    /// <param name="currency">The currency of the transactions.</param>
    /// <param name="payee">The payee, regardless of case and surrounding whitespace, or <c>null</c> for the
    /// transactions without a payee.</param>
    /// <param name="cancellationToken">A token to signal cancellation.</param>
    /// <returns>The transactions, including their bank account.</returns>
    public async Task<List<Transaction>> GetPayeeTransactions(DateOnly from, DateOnly to, string currency,
        string? payee, CancellationToken cancellationToken = default)
    {
        var transactions = await OutgoingTransactions(BookedTransactions(from, to)
            .Where(transaction => transaction.Currency == currency)
            .Include(transaction => transaction.BankAccount), cancellationToken);

        // Payees are compared like in GetSpendingByPayee, which SQLite can't do for non-ASCII letters
        var key = PayeeKey(payee);
        return transactions
            .Where(transaction => PayeeKey(transaction.GetCounterparty()) == key)
            .OrderByDescending(transaction => transaction.Date)
            .ToList();
    }

    /// <summary>
    /// Gets the outgoing transactions of the query, without the transfers to the user's own bank accounts.
    /// </summary>
    private async Task<List<Transaction>> OutgoingTransactions(IQueryable<Transaction> transactions,
        CancellationToken cancellationToken)
    {
        var ownIbans = (await _dbContext.BankAccounts
                .Where(account => account.Iban != null)
                .Select(account => account.Iban!)
                .ToListAsync(cancellationToken))
            .Select(NormalizeIban)
            .ToHashSet();
        var loaded = await transactions.AsNoTracking().ToListAsync(cancellationToken);

        // SQLite can't compare decimals, so the outgoing transactions are picked here
        return loaded
            .Where(transaction => transaction.Amount < 0 &&
                                  (transaction.PayeeIban == null ||
                                   !ownIbans.Contains(NormalizeIban(transaction.PayeeIban))))
            .ToList();
    }

    private IQueryable<Transaction> BookedTransactions(DateOnly from, DateOnly to)
    {
        var start = from.ToDateTime(TimeOnly.MinValue);
        var end = to.AddDays(1).ToDateTime(TimeOnly.MinValue);
        return _dbContext.Transactions.Where(transaction =>
            transaction.Status == TransactionStatus.Booked &&
            transaction.BankAccount != null && transaction.BankAccount.IncludeInAnalytics &&
            transaction.Date >= start && transaction.Date < end);
    }

    private static string NormalizeIban(string iban) =>
        string.Concat(iban.Where(character => !char.IsWhiteSpace(character))).ToUpperInvariant();

    private static string PayeeKey(string? payee) => payee?.Trim().ToUpperInvariant() ?? "";

    private static string DisplayName(IEnumerable<string> spellings) => spellings
        .Select(spelling => spelling.Trim())
        .GroupBy(spelling => spelling, StringComparer.Ordinal)
        .OrderByDescending(spelling => spelling.Count())
        .ThenBy(spelling => spelling.Key, StringComparer.Ordinal)
        .First().Key;
}
