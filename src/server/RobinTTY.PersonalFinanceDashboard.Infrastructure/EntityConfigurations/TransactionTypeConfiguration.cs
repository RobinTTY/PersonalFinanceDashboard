using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RobinTTY.PersonalFinanceDashboard.Core.Models;

namespace RobinTTY.PersonalFinanceDashboard.Infrastructure.EntityConfigurations;

/// <summary>
/// Configures how <see cref="Transaction"/>s are stored.
/// </summary>
public class TransactionTypeConfiguration : IEntityTypeConfiguration<Transaction>
{
    /// <inheritdoc />
    public void Configure(EntityTypeBuilder<Transaction> builder)
    {
        builder.HasOne(transaction => transaction.BankAccount)
            .WithMany(account => account.Transactions)
            .OnDelete(DeleteBehavior.Cascade);
        builder.Property(transaction => transaction.Status).HasConversion<string>();
        builder.Property(transaction => transaction.Date)
            .HasComputedColumnSql(
                $"COALESCE(\"{nameof(Transaction.ValueDate)}\", \"{nameof(Transaction.BookingDate)}\")",
                stored: false);
        builder.HasIndex("BankAccountId", nameof(Transaction.Date));
        // Scoped to the bank account, since external transaction ids are only unique per account
        builder.ConfigureSource("BankAccountId");
    }
}
