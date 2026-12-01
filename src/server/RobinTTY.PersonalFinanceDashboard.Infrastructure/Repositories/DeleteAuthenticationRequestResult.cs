using RobinTTY.PersonalFinanceDashboard.Core.DataProviders;
using RobinTTY.PersonalFinanceDashboard.Core.Models;

namespace RobinTTY.PersonalFinanceDashboard.Infrastructure.Repositories;

/// <summary>
/// The outcome of deleting an <see cref="AuthenticationRequest"/>.
/// </summary>
public abstract record DeleteAuthenticationRequestResult
{
    /// <summary>
    /// The authentication request was deleted at the data provider and locally.
    /// </summary>
    public sealed record Deleted : DeleteAuthenticationRequestResult;

    /// <summary>
    /// The authentication request doesn't exist.
    /// </summary>
    public sealed record NotFound : DeleteAuthenticationRequestResult;

    /// <summary>
    /// The data provider couldn't delete the authentication request, so it was kept.
    /// </summary>
    /// <param name="Error">The error returned by the data provider.</param>
    public sealed record ProviderFailed(ThirdPartyError Error) : DeleteAuthenticationRequestResult;
}
