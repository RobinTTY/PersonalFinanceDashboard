using RobinTTY.PersonalFinanceDashboard.Core.Models;
using RobinTTY.PersonalFinanceDashboard.Infrastructure.Repositories;

namespace RobinTTY.PersonalFinanceDashboard.Api.Resolvers.Queries;

/// <summary>
/// <see cref="Transaction"/> related query resolvers.
/// </summary>
[QueryType]
public class TransactionQueryResolvers
{
    /// <summary>
    /// Look up transactions. A search finds the transactions whose payer, payee, description, category or notes
    /// contain the text, ignoring the case of ASCII letters.
    /// </summary>
    /// <param name="repository">The injected repository to use for data retrieval.</param>
    /// <param name="search">Text to search the transactions for.</param>
    /// <param name="order">The order of the transactions, by their date.</param>
    [UsePaging]
    [UseProjection]
    [UseFiltering]
    public IQueryable<Transaction> GetTransactions(TransactionRepository repository, string? search = null,
        TransactionOrder order = TransactionOrder.NewestFirst) =>
        repository.GetTransactions(search, order);

    /// <summary>
    /// Look up transactions of an account. A search finds the transactions whose payer, payee, description, category
    /// or notes contain the text, ignoring the case of ASCII letters.
    /// </summary>
    /// <param name="repository">The injected repository to use for data retrieval.</param>
    /// <param name="accountId">The id of the account to retrieve.</param>
    /// <param name="search">Text to search the transactions for.</param>
    /// <param name="order">The order of the transactions, by their date.</param>
    [UsePaging]
    [UseProjection]
    [UseFiltering]
    public IQueryable<Transaction> GetTransactionsByAccountId(TransactionRepository repository, Guid accountId,
        string? search = null, TransactionOrder order = TransactionOrder.NewestFirst) =>
        repository.GetTransactionsByAccountId(accountId, search, order);
}
