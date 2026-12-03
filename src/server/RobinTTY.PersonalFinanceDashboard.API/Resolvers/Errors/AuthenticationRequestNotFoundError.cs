namespace RobinTTY.PersonalFinanceDashboard.Api.Resolvers.Errors;

/// <summary>
/// The requested authentication request doesn't exist.
/// </summary>
/// <param name="id">The id of the authentication request.</param>
public sealed class AuthenticationRequestNotFoundError(Guid id)
{
    /// <summary>
    /// The id of the authentication request.
    /// </summary>
    public Guid Id { get; } = id;

    /// <summary>
    /// Describes the error.
    /// </summary>
    public string Message => $"Authentication request with id {Id} does not exist.";
}
