using RobinTTY.PersonalFinanceDashboard.Core.Extensions;
using RobinTTY.PersonalFinanceDashboard.Core.Models;

namespace RobinTTY.PersonalFinanceDashboard.Api.Types;

/// <summary>
/// Fields of <see cref="Transaction"/> that aren't stored on the entity.
/// </summary>
[ObjectType<Transaction>]
public static partial class TransactionNode
{
    static partial void Configure(IObjectTypeDescriptor<Transaction> descriptor)
    {
        // The counterparty is derived from these, so they're loaded even if the query doesn't select them
        descriptor.Field(transaction => transaction.Amount).IsProjected();
        descriptor.Field(transaction => transaction.Payer).IsProjected();
        descriptor.Field(transaction => transaction.Payee).IsProjected();
        descriptor.Field(transaction => transaction.Description).IsProjected();
    }

    /// <summary>
    /// The other party of the transaction: the payee of outgoing and the payer of incoming transactions. If it has
    /// no name, the description, since card payments often only name the merchant there.
    /// </summary>
    public static string? GetCounterparty([Parent] Transaction transaction) => transaction.GetCounterparty();
}
