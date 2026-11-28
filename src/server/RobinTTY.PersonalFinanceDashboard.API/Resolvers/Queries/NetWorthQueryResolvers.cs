using RobinTTY.PersonalFinanceDashboard.Core.Models;
using RobinTTY.PersonalFinanceDashboard.Infrastructure.Repositories;

namespace RobinTTY.PersonalFinanceDashboard.Api.Resolvers.Queries;

/// <summary>
/// <see cref="NetWorthSeries"/> related query resolvers.
/// </summary>
[QueryType]
public sealed class NetWorthQueryResolvers
{
    /// <summary>
    /// Look up the combined balance of the accounts included in analytics at the end of each day, from the day of
    /// the earliest transaction up to today (UTC) but at most 365 days. There is one series per currency, the one
    /// with the most accounts first.
    /// </summary>
    /// <param name="repository">The injected repository to use for data retrieval.</param>
    /// <param name="cancellationToken">A token to signal cancellation.</param>
    public Task<List<NetWorthSeries>> GetNetWorthHistory(NetWorthRepository repository,
        CancellationToken cancellationToken) =>
        repository.GetNetWorthHistory(cancellationToken);
}
