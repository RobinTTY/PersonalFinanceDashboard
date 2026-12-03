using RobinTTY.PersonalFinanceDashboard.Core.DataProviders;

namespace RobinTTY.PersonalFinanceDashboard.Api.Resolvers.Errors;

/// <summary>
/// The request to the bank data provider failed.
/// </summary>
/// <param name="error">The error returned by the data provider.</param>
public sealed class BankDataProviderError(ThirdPartyError error)
{
    /// <summary>
    /// Describes the error, as returned by the data provider.
    /// </summary>
    public string Message { get; } = error.Message;
}
