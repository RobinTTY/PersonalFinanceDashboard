using System.Net.Http.Json;
using System.Text.Json;

namespace RobinTTY.PersonalFinanceDashboard.API.Tests.TestUtilities;

internal static class GraphQlClient
{
    /// <summary>
    /// Sends a GraphQL request and returns the response body.
    /// </summary>
    public static async Task<JsonElement> PostGraphQl(this HttpClient client, string query, object? variables = null)
    {
        var response = await client.PostAsJsonAsync("/graphql", new { query, variables });
        return JsonElement.Parse(await response.Content.ReadAsStringAsync());
    }

    /// <summary>
    /// Follows the given property names starting at "data".
    /// </summary>
    public static JsonElement Data(this JsonElement response, params string[] path) =>
        path.Aggregate(response.GetProperty("data"), (element, name) => element.GetProperty(name));

    /// <summary>
    /// The type of the first error in the payload of the mutation, which has to select
    /// <c>errors { __typename ... on Error { message } }</c>.
    /// </summary>
    public static string? MutationError(this JsonElement response) =>
        FirstPayloadError(response).GetProperty("__typename").GetString();

    /// <summary>
    /// The message of the first error in the payload of the mutation.
    /// </summary>
    public static string? MutationErrorMessage(this JsonElement response) =>
        FirstPayloadError(response).GetProperty("message").GetString();

    private static JsonElement FirstPayloadError(JsonElement response)
    {
        Assert.False(response.TryGetProperty("errors", out var errors), $"Request failed: {errors}");
        return response.GetProperty("data").EnumerateObject().Single().Value.GetProperty("errors")[0];
    }
}
