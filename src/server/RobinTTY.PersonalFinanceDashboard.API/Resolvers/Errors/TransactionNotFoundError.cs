namespace RobinTTY.PersonalFinanceDashboard.Api.Resolvers.Errors;

/// <summary>
/// The requested transaction doesn't exist.
/// </summary>
/// <param name="id">The id of the transaction.</param>
public sealed class TransactionNotFoundError(Guid id)
{
    /// <summary>
    /// The id of the transaction.
    /// </summary>
    public Guid Id { get; } = id;

    /// <summary>
    /// Describes the error.
    /// </summary>
    public string Message => $"Transaction with id {Id} does not exist.";
}
