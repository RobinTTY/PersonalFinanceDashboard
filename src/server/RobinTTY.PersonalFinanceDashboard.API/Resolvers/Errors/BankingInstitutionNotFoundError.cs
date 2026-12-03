namespace RobinTTY.PersonalFinanceDashboard.Api.Resolvers.Errors;

/// <summary>
/// The requested banking institution doesn't exist.
/// </summary>
/// <param name="id">The id of the banking institution.</param>
public sealed class BankingInstitutionNotFoundError(Guid id)
{
    /// <summary>
    /// The id of the banking institution.
    /// </summary>
    public Guid Id { get; } = id;

    /// <summary>
    /// Describes the error.
    /// </summary>
    public string Message => $"Banking institution with id {Id} does not exist.";
}
