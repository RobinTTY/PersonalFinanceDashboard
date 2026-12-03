using RobinTTY.PersonalFinanceDashboard.Core.Models;

namespace RobinTTY.PersonalFinanceDashboard.Core.Extensions;

/// <summary>
/// Derives values from the data of a <see cref="Transaction"/>.
/// </summary>
public static class TransactionExtensions
{
    /// <summary>
    /// Gets the other party of the transaction: the payee of outgoing and the payer of incoming transactions. If it
    /// has no name, the description is used, since card payments often only name the merchant there.
    /// </summary>
    /// <param name="transaction">The transaction.</param>
    /// <returns>The counterparty without surrounding whitespace, or <c>null</c> if neither is known.</returns>
    public static string? GetCounterparty(this Transaction transaction)
    {
        var party = transaction.Amount < 0 ? transaction.Payee : transaction.Payer;
        if (!string.IsNullOrWhiteSpace(party))
            return party.Trim();
        return string.IsNullOrWhiteSpace(transaction.Description) ? null : transaction.Description.Trim();
    }
}
