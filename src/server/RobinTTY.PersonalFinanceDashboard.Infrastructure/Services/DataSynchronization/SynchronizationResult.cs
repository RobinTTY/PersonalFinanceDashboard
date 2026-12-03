namespace RobinTTY.PersonalFinanceDashboard.Infrastructure.Services.DataSynchronization;

/// <summary>
/// The outcome of synchronizing one type of data. It counts retrievals: one per bank account for accounts and
/// transactions, one per data provider for banking institutions and authentication requests.
/// </summary>
/// <param name="Retrieved">The number of retrievals that succeeded and were stored.</param>
/// <param name="Failed">The number of retrievals that failed, or whose entity doesn't exist.</param>
/// <param name="Skipped">The number of retrievals that weren't due.</param>
public sealed record SynchronizationResult(int Retrieved = 0, int Failed = 0, int Skipped = 0)
{
    /// <summary>
    /// Nothing was synchronized.
    /// </summary>
    public static SynchronizationResult None { get; } = new();

    /// <summary>
    /// One retrieval succeeded.
    /// </summary>
    public static SynchronizationResult OneRetrieved { get; } = new(Retrieved: 1);

    /// <summary>
    /// One retrieval failed.
    /// </summary>
    public static SynchronizationResult OneFailed { get; } = new(Failed: 1);

    /// <summary>
    /// One retrieval wasn't due.
    /// </summary>
    public static SynchronizationResult OneSkipped { get; } = new(Skipped: 1);

    /// <summary>
    /// Whether all retrievals that were due succeeded.
    /// </summary>
    public bool Succeeded => Failed == 0;

    /// <summary>
    /// Adds up the counts of two results.
    /// </summary>
    public static SynchronizationResult operator +(SynchronizationResult left, SynchronizationResult right) =>
        new(left.Retrieved + right.Retrieved, left.Failed + right.Failed, left.Skipped + right.Skipped);

    /// <inheritdoc />
    public override string ToString() => $"{Retrieved} retrieved, {Failed} failed, {Skipped} skipped";
}
