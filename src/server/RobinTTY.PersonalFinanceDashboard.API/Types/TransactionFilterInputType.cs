using HotChocolate.Data.Filters;
using RobinTTY.PersonalFinanceDashboard.Core.Models;

namespace RobinTTY.PersonalFinanceDashboard.Api.Types;

/// <summary>
/// The fields <see cref="Transaction"/>s can be filtered by. The amount is left out, since SQLite can't compare
/// decimals.
/// </summary>
public class TransactionFilterInputType : FilterInputType<Transaction>
{
    /// <inheritdoc />
    protected override void Configure(IFilterInputTypeDescriptor<Transaction> descriptor)
    {
        descriptor.BindFieldsExplicitly();
        descriptor.Field(transaction => transaction.Date);
        descriptor.Field(transaction => transaction.Status);
        descriptor.Field(transaction => transaction.Source);
        descriptor.Field(transaction => transaction.Currency);
        descriptor.Field(transaction => transaction.Category);
        descriptor.Field(transaction => transaction.Payer);
        descriptor.Field(transaction => transaction.Payee);
        descriptor.Field(transaction => transaction.Description);
    }
}
