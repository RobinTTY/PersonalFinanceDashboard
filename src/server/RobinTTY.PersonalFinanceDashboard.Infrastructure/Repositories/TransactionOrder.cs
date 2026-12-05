namespace RobinTTY.PersonalFinanceDashboard.Infrastructure.Repositories;

/// <summary>
/// The order transactions are listed in, by their <see cref="Core.Models.Transaction.Date"/>.
/// </summary>
public enum TransactionOrder
{
    /// <summary>
    /// The most recent transactions first.
    /// </summary>
    NewestFirst,

    /// <summary>
    /// The oldest transactions first.
    /// </summary>
    OldestFirst
}
