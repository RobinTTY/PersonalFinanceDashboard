namespace RobinTTY.PersonalFinanceDashboard.Core.Models;

/// <summary>
/// The combined balance of the accounts in one currency over time.
/// </summary>
public sealed class NetWorthSeries
{
    /// <summary>
    /// The currency of the accounts, or <see langword="null"/> for accounts without a currency.
    /// </summary>
    public required string? Currency { get; init; }

    /// <summary>
    /// The combined balance at the end of each day, the oldest first.
    /// </summary>
    public required IReadOnlyList<NetWorthPoint> Points { get; init; }
}

/// <summary>
/// The combined balance of accounts at the end of a day.
/// </summary>
public sealed class NetWorthPoint
{
    /// <summary>
    /// The day.
    /// </summary>
    public required DateOnly Date { get; init; }

    /// <summary>
    /// The combined balance at the end of the day.
    /// </summary>
    public required decimal Value { get; init; }
}
