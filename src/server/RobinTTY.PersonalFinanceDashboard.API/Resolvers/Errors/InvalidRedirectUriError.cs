namespace RobinTTY.PersonalFinanceDashboard.Api.Resolvers.Errors;

/// <summary>
/// The provided redirect URI isn't a valid absolute URI.
/// </summary>
/// <param name="redirectUri">The provided redirect URI.</param>
public sealed class InvalidRedirectUriError(string redirectUri)
{
    /// <summary>
    /// The provided redirect URI.
    /// </summary>
    public string RedirectUri { get; } = redirectUri;

    /// <summary>
    /// Describes the error.
    /// </summary>
    public string Message => $"Redirect URI \"{RedirectUri}\" is not a valid absolute URI.";
}
