using RobinTTY.PersonalFinanceDashboard.Core.Models;
using RobinTTY.PersonalFinanceDashboard.Infrastructure.Repositories;

namespace RobinTTY.PersonalFinanceDashboard.Api.Resolvers.Queries;

/// <summary>
/// <see cref="SpendingByPayee"/> related query resolvers.
/// </summary>
[QueryType]
public sealed class SpendingQueryResolvers
{
    /// <summary>
    /// Look up the money spent per payee by the accounts included in analytics, in the booked outgoing transactions
    /// between two days (UTC). There is one result per currency, the one with the most transactions first.
    /// </summary>
    /// <param name="from">The first day to include.</param>
    /// <param name="to">The last day to include.</param>
    /// <param name="repository">The injected repository to use for data retrieval.</param>
    /// <param name="cancellationToken">A token to signal cancellation.</param>
    public Task<List<SpendingByPayee>> GetSpendingByPayee(DateOnly from, DateOnly to, SpendingRepository repository,
        CancellationToken cancellationToken) =>
        repository.GetSpendingByPayee(from, to, cancellationToken);

    /// <summary>
    /// Look up the transactions counted as the spending of a payee in <c>spendingByPayee</c>, the most recent first.
    /// </summary>
    /// <param name="from">The first day to include.</param>
    /// <param name="to">The last day to include.</param>
    /// <param name="currency">The currency of the transactions.</param>
    /// <param name="payee">The payee, or <c>null</c> for the transactions without a payee.</param>
    /// <param name="repository">The injected repository to use for data retrieval.</param>
    /// <param name="cancellationToken">A token to signal cancellation.</param>
    [UsePaging]
    public Task<List<Transaction>> GetPayeeTransactions(DateOnly from, DateOnly to, string currency, string? payee,
        SpendingRepository repository, CancellationToken cancellationToken) =>
        repository.GetPayeeTransactions(from, to, currency, payee, cancellationToken);
}
