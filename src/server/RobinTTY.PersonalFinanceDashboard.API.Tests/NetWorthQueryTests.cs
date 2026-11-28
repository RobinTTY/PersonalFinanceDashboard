using System.Globalization;
using System.Text.Json;
using RobinTTY.PersonalFinanceDashboard.API.Tests.TestUtilities;
using RobinTTY.PersonalFinanceDashboard.TestUtilities;

namespace RobinTTY.PersonalFinanceDashboard.API.Tests;

public class NetWorthQueryTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task NetWorthHistory_ReturnsTheBalanceOfEachDay()
    {
        var today = DateTime.UtcNow.Date;
        var account = TestData.Account(Guid.NewGuid(), "EUR", 100m);
        account.Transactions.Add(TestData.Transaction(Guid.NewGuid(), account, 10m, valueDate: today.AddDays(-2)));
        account.Transactions.Add(TestData.Transaction(Guid.NewGuid(), account, 40m, valueDate: today.AddDays(-1)));
        await factory.Seed(account);

        var response = await _client.PostGraphQl("{ netWorthHistory { currency points { date value } } }");

        var series = Assert.Single(response.Data("netWorthHistory").EnumerateArray());
        Assert.Equal("EUR", series.GetProperty("currency").GetString());
        Assert.Equal([(Day(today.AddDays(-2)), 60m), (Day(today.AddDays(-1)), 100m), (Day(today), 100m)],
            series.GetProperty("points").EnumerateArray().Select(Point));
    }

    private static string Day(DateTime date) => date.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);

    private static (string? Date, decimal Value) Point(JsonElement point) =>
        (point.GetProperty("date").GetString(), point.GetProperty("value").GetDecimal());
}
