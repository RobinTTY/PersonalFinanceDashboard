namespace RobinTTY.PersonalFinanceDashboard.Api.Resolvers.Errors;

/// <summary>
/// The bank account can't be deleted while it's synchronized, as the synchronization would recreate it.
/// </summary>
/// <param name="id">The id of the bank account.</param>
public sealed class BankAccountSynchronizedError(Guid id)
{
    /// <summary>
    /// The id of the bank account.
    /// </summary>
    public Guid Id { get; } = id;

    /// <summary>
    /// Describes the error.
    /// </summary>
    public string Message => $"Bank account with id {Id} is still synchronized. Disconnect its bank first.";
}
