using System.Text.Json;
using RobinTTY.PersonalFinanceDashboard.API.Tests.TestUtilities;
using RobinTTY.PersonalFinanceDashboard.TestUtilities;

namespace RobinTTY.PersonalFinanceDashboard.API.Tests;

public class SpendingQueryTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task SpendingByPayee_ReturnsTheSpendingOfEachPayee()
    {
        var account = TestData.Account(Guid.NewGuid());
        account.Transactions.Add(TestData.Transaction(Guid.NewGuid(), account, -12.5m,
            valueDate: new DateTime(2020, 3, 10), payee: "REWE"));
        await factory.Seed(account);

        var response = await _client.PostGraphQl(
            """{ spendingByPayee(from: "2020-03-10", to: "2020-03-10") { currency total payees { payee amount transactionCount } } }""");

        var spending = Assert.Single(response.Data("spendingByPayee").EnumerateArray());
        Assert.Equal("EUR", spending.GetProperty("currency").GetString());
        Assert.Equal(12.5m, spending.GetProperty("total").GetDecimal());
        var payeeSpending = Assert.Single(spending.GetProperty("payees").EnumerateArray());
        Assert.Equal("REWE", payeeSpending.GetProperty("payee").GetString());
        Assert.Equal(12.5m, payeeSpending.GetProperty("amount").GetDecimal());
        Assert.Equal(1, payeeSpending.GetProperty("transactionCount").GetInt32());
    }

    [Fact]
    public async Task PayeeTransactions_ReturnsTheTransactionsOfThePayee()
    {
        var account = TestData.Account(Guid.NewGuid());
        account.Name = "Checking";
        account.Transactions.Add(TestData.Transaction(Guid.NewGuid(), account, -7.5m,
            valueDate: new DateTime(2020, 4, 10), payee: "Bakery"));
        account.Transactions.Add(TestData.Transaction(Guid.NewGuid(), account, -3m,
            valueDate: new DateTime(2020, 4, 10), payee: "Kiosk"));
        await factory.Seed(account);

        var response = await _client.PostGraphQl(
            """{ payeeTransactions(from: "2020-04-10", to: "2020-04-10", currency: "EUR", payee: "Bakery") { nodes { amount payee bankAccount { name } } } }""");

        var transaction = Assert.Single(response.Data("payeeTransactions").GetProperty("nodes").EnumerateArray());
        Assert.Equal(-7.5m, transaction.GetProperty("amount").GetDecimal());
        Assert.Equal("Bakery", transaction.GetProperty("payee").GetString());
        Assert.Equal("Checking", transaction.GetProperty("bankAccount").GetProperty("name").GetString());
    }

    [Fact]
    public async Task PayeeTransactions_ReturnsTheTransactionsPageByPage()
    {
        var account = TestData.Account(Guid.NewGuid());
        foreach (var day in new[] { 1, 2, 3 })
            account.Transactions.Add(TestData.Transaction(Guid.NewGuid(), account, -day,
                valueDate: new DateTime(2020, 5, day), payee: "Pharmacy"));
        await factory.Seed(account);

        const string query =
            """query($after: String) { payeeTransactions(from: "2020-05-01", to: "2020-05-31", currency: "EUR", payee: "Pharmacy", first: 2, after: $after) { pageInfo { hasNextPage endCursor } nodes { amount } } }""";
        var first = (await _client.PostGraphQl(query)).Data("payeeTransactions");
        var endCursor = first.GetProperty("pageInfo").GetProperty("endCursor").GetString();
        var second = (await _client.PostGraphQl(query, new { after = endCursor })).Data("payeeTransactions");

        Assert.Equal([-3m, -2m], Amounts(first));
        Assert.True(first.GetProperty("pageInfo").GetProperty("hasNextPage").GetBoolean());
        Assert.Equal([-1m], Amounts(second));
        Assert.False(second.GetProperty("pageInfo").GetProperty("hasNextPage").GetBoolean());
    }

    private static IEnumerable<decimal> Amounts(JsonElement connection) =>
        connection.GetProperty("nodes").EnumerateArray().Select(node => node.GetProperty("amount").GetDecimal());
}
