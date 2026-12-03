using System.Text.Json;
using RobinTTY.PersonalFinanceDashboard.API.Tests.TestUtilities;
using RobinTTY.PersonalFinanceDashboard.Core.Models;
using RobinTTY.PersonalFinanceDashboard.TestUtilities;

namespace RobinTTY.PersonalFinanceDashboard.API.Tests;

public class TransactionQueryTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private const string TransactionsByAccountQuery = """
                                                      query($id: UUID!, $first: Int!, $after: String) {
                                                        transactionsByAccountId(accountId: $id, first: $first, after: $after) {
                                                          nodes { amount }
                                                          pageInfo { hasNextPage endCursor }
                                                        }
                                                      }
                                                      """;

    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task TransactionsByAccountId_OnlyReturnsTheTransactionsOfTheAccount()
    {
        var account = await SeedAccountWithTransactions(-10m, -20m);
        await SeedAccountWithTransactions(-30m);

        var response = await _client.PostGraphQl(TransactionsByAccountQuery,
            new { id = account.Id, first = 10, after = (string?)null });

        Assert.Equal([-10m, -20m], Amounts(response.Data("transactionsByAccountId")));
    }

    [Fact]
    public async Task TransactionsByAccountId_ArePagedNewestFirst()
    {
        var account = await SeedAccountWithTransactions(-10m, -20m, -30m);

        var firstPage = (await _client.PostGraphQl(TransactionsByAccountQuery,
            new { id = account.Id, first = 2, after = (string?)null })).Data("transactionsByAccountId");
        var endCursor = firstPage.GetProperty("pageInfo").GetProperty("endCursor").GetString();
        var secondPage = (await _client.PostGraphQl(TransactionsByAccountQuery,
            new { id = account.Id, first = 2, after = endCursor })).Data("transactionsByAccountId");

        Assert.Equal([-10m, -20m], Amounts(firstPage));
        Assert.True(firstPage.GetProperty("pageInfo").GetProperty("hasNextPage").GetBoolean());
        Assert.Equal([-30m], Amounts(secondPage));
        Assert.False(secondPage.GetProperty("pageInfo").GetProperty("hasNextPage").GetBoolean());
    }

    [Fact]
    public async Task TransactionsByAccountId_PagesSameDayTransactionsOnce()
    {
        var account = TestData.ManualAccount();
        account.Transactions.AddRange(Enumerable.Range(1, 5)
            .Select(amount => TestData.Transaction(Guid.NewGuid(), account, amount)));
        await factory.Seed(account);

        var amounts = new List<decimal>();
        string? endCursor = null;
        do
        {
            var page = (await _client.PostGraphQl(TransactionsByAccountQuery,
                new { id = account.Id, first = 2, after = endCursor })).Data("transactionsByAccountId");
            amounts.AddRange(Amounts(page));
            var pageInfo = page.GetProperty("pageInfo");
            endCursor = pageInfo.GetProperty("hasNextPage").GetBoolean()
                ? pageInfo.GetProperty("endCursor").GetString()
                : null;
        } while (endCursor != null);

        Assert.Equal([1m, 2m, 3m, 4m, 5m], amounts.Order());
    }

    [Fact]
    public async Task TransactionsByAccountId_DateFallsBackToTheBookingDate()
    {
        var account = TestData.ManualAccount();
        var withoutValueDate = TestData.Transaction(Guid.NewGuid(), account, -10m);
        withoutValueDate.ValueDate = null;
        withoutValueDate.BookingDate = new DateTime(2026, 11, 12);
        account.Transactions.AddRange(withoutValueDate,
            TestData.Transaction(Guid.NewGuid(), account, -20m, valueDate: new DateTime(2026, 11, 11)));
        await factory.Seed(account);

        var page = (await _client.PostGraphQl(
            "query($id: UUID!) { transactionsByAccountId(accountId: $id, first: 10) { nodes { amount date } } }",
            new { id = account.Id })).Data("transactionsByAccountId");

        Assert.Equal([-10m, -20m], Amounts(page));
        Assert.Equal(new DateTime(2026, 11, 12),
            page.GetProperty("nodes")[0].GetProperty("date").GetDateTime());
    }

    [Fact]
    public async Task TransactionsByAccountId_CounterpartyIsDerivedEvenIfItsFieldsAreNotSelected()
    {
        var account = TestData.ManualAccount();
        var incoming = TestData.Transaction(Guid.NewGuid(), account, 30m, valueDate: new DateTime(2026, 11, 12),
            payee: "Me");
        incoming.Payer = "Employer";
        account.Transactions.AddRange(incoming,
            TestData.Transaction(Guid.NewGuid(), account, -10m, valueDate: new DateTime(2026, 11, 11),
                payee: " REWE ", description: "Groceries"),
            TestData.Transaction(Guid.NewGuid(), account, -20m, valueDate: new DateTime(2026, 11, 10),
                description: "Card payment IKEA"),
            TestData.Transaction(Guid.NewGuid(), account, -40m, valueDate: new DateTime(2026, 11, 9)));
        await factory.Seed(account);

        var page = (await _client.PostGraphQl(
            "query($id: UUID!) { transactionsByAccountId(accountId: $id, first: 10) { nodes { counterparty } } }",
            new { id = account.Id })).Data("transactionsByAccountId");

        Assert.Equal(["Employer", "REWE", "Card payment IKEA", null],
            page.GetProperty("nodes").EnumerateArray().Select(node => node.GetProperty("counterparty").GetString()));
    }

    [Fact]
    public async Task Transactions_ArePagedNewestFirstAndIncludeTheirAccount()
    {
        // Newer than the transactions of the other tests, so they make up the first page
        var account = await SeedAccountWithTransactions(new DateTime(2099, 1, 10), -10m, -20m, -30m);

        var page = (await _client.PostGraphQl("""
                                              query {
                                                transactions(first: 2) { nodes { amount bankAccount { id } } pageInfo { hasNextPage } }
                                              }
                                              """)).Data("transactions");

        Assert.Equal([-10m, -20m], Amounts(page));
        Assert.All(page.GetProperty("nodes").EnumerateArray(), node =>
            Assert.Equal(account.Id.ToString(), node.GetProperty("bankAccount").GetProperty("id").GetString()));
        Assert.True(page.GetProperty("pageInfo").GetProperty("hasNextPage").GetBoolean());
    }

    /// <summary>
    /// Seeds an account whose transactions are a day apart, the first one being the newest.
    /// </summary>
    private Task<BankAccount> SeedAccountWithTransactions(params decimal[] amounts) =>
        SeedAccountWithTransactions(new DateTime(2026, 11, 10), amounts);

    /// <inheritdoc cref="SeedAccountWithTransactions(decimal[])"/>
    /// <param name="newest">The value date of the first transaction.</param>
    /// <param name="amounts">The amounts of the transactions.</param>
    private async Task<BankAccount> SeedAccountWithTransactions(DateTime newest, params decimal[] amounts)
    {
        var account = TestData.ManualAccount();
        account.Transactions.AddRange(amounts.Select((amount, index) => TestData.Transaction(Guid.NewGuid(), account,
            amount, valueDate: newest.AddDays(-index))));
        return await factory.Seed(account);
    }

    private static List<decimal> Amounts(JsonElement page) =>
        page.GetProperty("nodes").EnumerateArray().Select(node => node.GetProperty("amount").GetDecimal()).ToList();
}
