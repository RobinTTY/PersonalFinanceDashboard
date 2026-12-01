using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;
using RobinTTY.PersonalFinanceDashboard.Core.Models;
using RobinTTY.PersonalFinanceDashboard.Infrastructure.Repositories;
using RobinTTY.PersonalFinanceDashboard.Infrastructure.Tests.TestUtilities;
using RobinTTY.PersonalFinanceDashboard.TestUtilities;

namespace RobinTTY.PersonalFinanceDashboard.Infrastructure.Tests.Repositories;

public sealed class BankAccountRepositoryTests : IDisposable
{
    private readonly SyncTestEnvironment _env = new();

    public void Dispose() => _env.Dispose();

    [Fact]
    public async Task DeleteBankAccount_AlsoDeletesItsRetrievalMetadata()
    {
        var account = TestData.Account(Guid.NewGuid());
        var otherAccount = TestData.Account(Guid.NewGuid());
        await _env.Seed(account, otherAccount);
        await _env.Seed(Metadata(account.Id!.Value, ThirdPartyDataType.Transactions),
            Metadata(account.Id!.Value, ThirdPartyDataType.BankAccounts),
            Metadata(otherAccount.Id!.Value, ThirdPartyDataType.Transactions));

        await using (var dbContext = _env.CreateDbContext())
        {
            var repository = new BankAccountRepository(dbContext, NullLogger<BankAccountRepository>.Instance,
                _env.Time);
            Assert.Equal(DeleteResult.Deleted, await repository.DeleteBankAccount(account.Id!.Value,
                TestContext.Current.CancellationToken));
        }

        await using var verifyContext = _env.CreateDbContext();
        var remaining = await verifyContext.ThirdPartyDataRetrievalMetadata
            .Where(metadata => metadata.SynchronizationEntityId != null)
            .Select(metadata => metadata.SynchronizationEntityId)
            .ToListAsync(TestContext.Current.CancellationToken);
        Assert.Equal([otherAccount.Id], remaining);
    }

    private static ThirdPartyDataRetrievalMetadata Metadata(Guid accountId, ThirdPartyDataType dataType) =>
        new()
        {
            DataSource = DataSource.GoCardless,
            DataType = dataType,
            SynchronizationEntityId = accountId,
            LastRetrievalTime = DateTime.UtcNow
        };
}
