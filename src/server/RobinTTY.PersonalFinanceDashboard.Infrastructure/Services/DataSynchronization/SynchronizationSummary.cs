using RobinTTY.PersonalFinanceDashboard.Core.Models;

namespace RobinTTY.PersonalFinanceDashboard.Infrastructure.Services.DataSynchronization;

/// <summary>
/// The outcome of a synchronization, per type of data.
/// </summary>
public sealed class SynchronizationSummary
{
    private readonly Dictionary<ThirdPartyDataType, SynchronizationResult> _results = [];

    /// <summary>
    /// The outcome per synchronized type of data.
    /// </summary>
    public IReadOnlyDictionary<ThirdPartyDataType, SynchronizationResult> Results => _results;

    /// <summary>
    /// Whether all retrievals that were due succeeded.
    /// </summary>
    public bool Succeeded => _results.Values.All(result => result.Succeeded);

    /// <summary>
    /// The total number of retrievals that succeeded.
    /// </summary>
    public int Retrieved => _results.Values.Sum(result => result.Retrieved);

    /// <summary>
    /// Adds the outcome of synchronizing a type of data, to the outcome of earlier synchronizations of that type.
    /// </summary>
    /// <param name="dataType">The type of the synchronized data.</param>
    /// <param name="result">The outcome.</param>
    public void Add(ThirdPartyDataType dataType, SynchronizationResult result) =>
        _results[dataType] = _results.TryGetValue(dataType, out var earlier) ? earlier + result : result;

    /// <inheritdoc />
    public override string ToString() =>
        string.Join("; ", _results.Select(entry => $"{entry.Key}: {entry.Value}"));
}
