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
}
