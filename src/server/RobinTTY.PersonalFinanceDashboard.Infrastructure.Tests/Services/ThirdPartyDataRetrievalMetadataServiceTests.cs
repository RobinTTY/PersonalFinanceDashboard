using Microsoft.EntityFrameworkCore;
using RobinTTY.PersonalFinanceDashboard.Core.Models;
using RobinTTY.PersonalFinanceDashboard.Infrastructure.Services;
using RobinTTY.PersonalFinanceDashboard.Infrastructure.Tests.TestUtilities;

namespace RobinTTY.PersonalFinanceDashboard.Infrastructure.Tests.Services;

public sealed class ThirdPartyDataRetrievalMetadataServiceTests : IDisposable
{
    private readonly SyncTestEnvironment _env = new();

    public void Dispose() => _env.Dispose();

    [Theory]
    [InlineData(1, 1)]
    [InlineData(2, 2)]
    [InlineData(3, 4)]
    [InlineData(5, 16)]
    [InlineData(6, 24)]
    [InlineData(1000, 24)]
    public void RetryDelay_DoublesWithEveryFailureUpToTheRetrievalInterval(int consecutiveFailures,
        int expectedHours)
    {
        var delay = ThirdPartyDataRetrievalMetadataService.GetRetryDelay(consecutiveFailures, TimeSpan.FromDays(1));

        Assert.Equal(TimeSpan.FromHours(expectedHours), delay);
    }

    [Fact]
    public async Task GetEntitiesDueForRetrieval_ReturnsStaleNeverRetrievedAndRetryableEntities()
    {
        var fresh = Guid.NewGuid();
        var stale = Guid.NewGuid();
        var neverRetrieved = Guid.NewGuid();
        var waitingForRetry = Guid.NewGuid();
        var dueForRetry = Guid.NewGuid();
        await _env.Seed(
            Metadata(fresh, _env.UtcNow.AddHours(-1)),
            Metadata(stale, _env.UtcNow.AddDays(-2)),
            Metadata(waitingForRetry, _env.UtcNow.AddDays(-2), _env.UtcNow.AddHours(1)),
            Metadata(dueForRetry, _env.UtcNow.AddHours(-1), _env.UtcNow.AddMinutes(-1)));

        await using var dbContext = _env.CreateDbContext();
        var due = await _env.CreateMetadataService(dbContext).GetEntitiesDueForRetrieval(DataSource.GoCardless,
            ThirdPartyDataType.Transactions, [fresh, stale, neverRetrieved, waitingForRetry, dueForRetry],
            TestContext.Current.CancellationToken);

        Assert.Equal(new HashSet<Guid> { stale, neverRetrieved, dueForRetry }, due);
    }

    [Fact]
    public async Task ResetDataExpiry_OfSeveralEntities_UpdatesAndAddsTheirRecords()
    {
        var failed = Guid.NewGuid();
        var neverRetrieved = Guid.NewGuid();
        var failedMetadata = Metadata(failed, _env.UtcNow.AddDays(-2), _env.UtcNow.AddHours(1));
        failedMetadata.ConsecutiveFailures = 2;
        failedMetadata.LastError = "Rate limit exceeded";
        await _env.Seed(failedMetadata);

        await using (var dbContext = _env.CreateDbContext())
        {
            var service = _env.CreateMetadataService(dbContext);
            await service.ResetDataExpiry(DataSource.GoCardless, ThirdPartyDataType.Transactions,
                [failed, neverRetrieved], TestContext.Current.CancellationToken);
            Assert.Equal(2, service.RecordedRetrievals);
        }

        await using var verification = _env.CreateDbContext();
        var records = await verification.ThirdPartyDataRetrievalMetadata
            .Where(record => record.SynchronizationEntityId == failed ||
                             record.SynchronizationEntityId == neverRetrieved)
            .ToListAsync(TestContext.Current.CancellationToken);
        Assert.Equal(2, records.Count);
        Assert.All(records, record =>
        {
            Assert.Equal(_env.UtcNow, record.LastRetrievalTime);
            Assert.Equal(0, record.ConsecutiveFailures);
            Assert.Null(record.LastError);
            Assert.Null(record.NextRetryTime);
        });
    }

    [Fact]
    public async Task DuplicateMetadataOfAnEntity_IsRejected()
    {
        var entityId = Guid.NewGuid();
        await _env.Seed(Metadata(entityId, _env.UtcNow));

        await Assert.ThrowsAnyAsync<DbUpdateException>(() => _env.Seed(Metadata(entityId, _env.UtcNow)));
    }

    [Fact]
    public async Task DuplicateMetadataOfDataRetrievedAsAWhole_IsRejected()
    {
        // The banking institutions record is seeded with the database
        var duplicate = Metadata(Guid.Empty, _env.UtcNow);
        duplicate.DataType = ThirdPartyDataType.BankingInstitutions;
        duplicate.SynchronizationEntityId = null;

        await Assert.ThrowsAnyAsync<DbUpdateException>(() => _env.Seed(duplicate));
    }

    private static ThirdPartyDataRetrievalMetadata Metadata(Guid entityId, DateTime lastRetrievalTime,
        DateTime? nextRetryTime = null) =>
        new()
        {
            DataSource = DataSource.GoCardless,
            DataType = ThirdPartyDataType.Transactions,
            SynchronizationEntityId = entityId,
            LastRetrievalTime = lastRetrievalTime,
            NextRetryTime = nextRetryTime
        };
}
