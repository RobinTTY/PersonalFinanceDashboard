namespace RobinTTY.PersonalFinanceDashboard.Api.Resolvers.Errors;

/// <summary>
/// The requested bank account doesn't exist.
/// </summary>
/// <param name="id">The id of the bank account.</param>
public sealed class BankAccountNotFoundError(Guid id)
{
    /// <summary>
    /// The id of the bank account.
    /// </summary>
    public Guid Id { get; } = id;

    /// <summary>
    /// Describes the error.
    /// </summary>
    public string Message => $"Bank account with id {Id} does not exist.";
}
