namespace RobinTTY.PersonalFinanceDashboard.Core.Models;

/// <summary>
/// The money spent in one currency, split by who received it.
/// </summary>
public sealed class SpendingByPayee
{
    /// <summary>
    /// The currency of the transactions.
    /// </summary>
    public required string Currency { get; init; }

    /// <summary>
    /// The money spent across all payees.
    /// </summary>
    public required decimal Total { get; init; }

    /// <summary>
    /// The money spent per payee, the largest amount first.
    /// </summary>
    public required IReadOnlyList<PayeeSpending> Payees { get; init; }
}

/// <summary>
/// The money spent on one payee.
/// </summary>
public sealed class PayeeSpending
{
    /// <summary>
    /// The name of the payee, or <see langword="null"/> for transactions without one.
    /// </summary>
    public required string? Payee { get; init; }

    /// <summary>
    /// The money spent, as a positive amount.
    /// </summary>
    public required decimal Amount { get; init; }

    /// <summary>
    /// The number of transactions the money was spent in.
    /// </summary>
    public required int TransactionCount { get; init; }
}
