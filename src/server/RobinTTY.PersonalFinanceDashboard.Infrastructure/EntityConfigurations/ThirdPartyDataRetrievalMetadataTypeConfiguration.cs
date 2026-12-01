using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RobinTTY.PersonalFinanceDashboard.Core.Models;

namespace RobinTTY.PersonalFinanceDashboard.Infrastructure.EntityConfigurations;

/// <summary>
/// Configures how <see cref="ThirdPartyDataRetrievalMetadata"/> is stored.
/// </summary>
public class
    ThirdPartyDataRetrievalMetadataTypeConfiguration : IEntityTypeConfiguration<ThirdPartyDataRetrievalMetadata>
{
    /// <inheritdoc />
    public void Configure(EntityTypeBuilder<ThirdPartyDataRetrievalMetadata> builder)
    {
        builder.Property(entity => entity.LastRetrievalTime).HasConversion<UtcDateTimeConverter>();
        builder.Property(entity => entity.NextRetryTime).HasConversion<UtcDateTimeConverter>();
        builder.Property(entity => entity.DataSource).HasConversion<string>();
        builder.Property(entity => entity.DataType).HasConversion<string>();
        builder.HasIndex(entity => new { entity.DataSource, entity.DataType, entity.SynchronizationEntityId })
            .IsUnique();
        builder.HasIndex(entity => new { entity.DataSource, entity.DataType })
            .IsUnique()
            .HasFilter($"\"{nameof(ThirdPartyDataRetrievalMetadata.SynchronizationEntityId)}\" IS NULL");
        builder.HasData(
            new ThirdPartyDataRetrievalMetadata
            {
                Id = new Guid("f948e52f-ad17-44b8-9cdf-e0b952f139b3"),
                DataType = ThirdPartyDataType.BankingInstitutions,
                DataSource = DataSource.GoCardless,
                LastRetrievalTime = DateTime.MinValue
            },
            new ThirdPartyDataRetrievalMetadata
            {
                Id = new Guid("0b53ec13-5a8c-4910-bfff-1ba06c3f3859"),
                DataType = ThirdPartyDataType.AuthenticationRequests,
                DataSource = DataSource.GoCardless,
                LastRetrievalTime = DateTime.MinValue
            }
        );
    }
}
