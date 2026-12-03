using RobinTTY.PersonalFinanceDashboard.Core.Models;

namespace RobinTTY.PersonalFinanceDashboard.Api.Resolvers.Errors;

/// <summary>
/// The institution can't be connected to a bank data provider, e.g. because it was created manually or the
/// provider discontinued it.
/// </summary>
/// <param name="institution">The institution.</param>
public sealed class InstitutionNotConnectableError(BankingInstitution institution)
{
    /// <summary>
    /// The id of the institution.
    /// </summary>
    public Guid InstitutionId { get; } = institution.Id!.Value;

    /// <summary>
    /// Describes the error.
    /// </summary>
    public string Message { get; } = $"{institution.Name} can't be connected to a bank data provider.";
}
