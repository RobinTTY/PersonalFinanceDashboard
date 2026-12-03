namespace RobinTTY.PersonalFinanceDashboard.Api.Resolvers.Errors;

/// <summary>
/// The banking institution can't be deleted, as it's synchronized from a data source.
/// </summary>
/// <param name="id">The id of the banking institution.</param>
public sealed class BankingInstitutionSynchronizedError(Guid id)
{
    /// <summary>
    /// The id of the banking institution.
    /// </summary>
    public Guid Id { get; } = id;

    /// <summary>
    /// Describes the error.
    /// </summary>
    public string Message => $"Banking institution with id {Id} is synchronized from a data source.";
}
