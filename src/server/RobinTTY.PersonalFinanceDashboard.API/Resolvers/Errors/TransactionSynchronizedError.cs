namespace RobinTTY.PersonalFinanceDashboard.Api.Resolvers.Errors;

/// <summary>
/// The transaction can't be deleted while its account is synchronized, as the synchronization would recreate it.
/// </summary>
/// <param name="id">The id of the transaction.</param>
public sealed class TransactionSynchronizedError(Guid id)
{
    /// <summary>
    /// The id of the transaction.
    /// </summary>
    public Guid Id { get; } = id;

    /// <summary>
    /// Describes the error.
    /// </summary>
    public string Message => $"Transaction with id {Id} belongs to an account that is still synchronized.";
}
