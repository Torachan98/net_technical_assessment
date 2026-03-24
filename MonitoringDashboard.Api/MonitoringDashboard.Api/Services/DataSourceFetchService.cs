using System.Net.Http.Headers;
using System.Text.Json;
using MonitoringDashboard.Api.Domain;
using MonitoringDashboard.Api.Domain.Entities;
using MonitoringDashboard.Api.DTOs;

namespace MonitoringDashboard.Api.Services;

public class DataSourceFetchService(IHttpClientFactory httpClientFactory, ILogger<DataSourceFetchService> logger)
    : IDataSourceFetchService
{
    public async Task<DataSourceDataResponse> FetchAsync(DataSource source, CancellationToken cancellationToken = default)
    {
        var fetchedAt = DateTimeOffset.UtcNow;
        try
        {
            if (source.Type == DataSourceType.Mock)
            {
                var json = string.IsNullOrWhiteSpace(source.MockPayloadJson)
                    ? "{}"
                    : source.MockPayloadJson!;
                using var doc = JsonDocument.Parse(json);
                return new DataSourceDataResponse
                {
                    FetchedAt = fetchedAt,
                    Payload = doc.RootElement.Clone()
                };
            }

            if (source.HttpMethod != HttpMethodKind.Get)
            {
                return new DataSourceDataResponse
                {
                    FetchedAt = fetchedAt,
                    Error = "Only HTTP GET is supported for public API sources."
                };
            }

            if (string.IsNullOrWhiteSpace(source.EndpointUrl))
            {
                return new DataSourceDataResponse
                {
                    FetchedAt = fetchedAt,
                    Error = "REST data source requires EndpointUrl."
                };
            }

            var client = httpClientFactory.CreateClient(nameof(DataSourceFetchService));
            ApplyHeadersToClient(client, source, logger);

            using var response = await client.GetAsync(source.EndpointUrl, cancellationToken);
            var body = await response.Content.ReadAsStringAsync(cancellationToken);
            if (!response.IsSuccessStatusCode)
            {
                return new DataSourceDataResponse
                {
                    FetchedAt = fetchedAt,
                    Error = $"HTTP {(int)response.StatusCode}: {body[..Math.Min(200, body.Length)]}"
                };
            }

            using var doc2 = JsonDocument.Parse(string.IsNullOrWhiteSpace(body) ? "{}" : body);
            return new DataSourceDataResponse
            {
                FetchedAt = fetchedAt,
                Payload = doc2.RootElement.Clone()
            };
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Fetch failed for data source {Id}", source.Id);
            return new DataSourceDataResponse
            {
                FetchedAt = fetchedAt,
                Error = ex.Message
            };
        }
    }

    /// <summary>Applies header rows + legacy HeadersJson (table rows win on duplicate names).</summary>
    public static void ApplyHeadersToClient(HttpClient client, DataSource source, ILogger? logger = null)
    {
        client.DefaultRequestHeaders.Clear();
        foreach (var h in source.Headers.OrderBy(x => x.Name, StringComparer.Ordinal))
        {
            if (string.IsNullOrWhiteSpace(h.Name)) continue;
            if (h.Name.Equals("Authorization", StringComparison.OrdinalIgnoreCase))
                client.DefaultRequestHeaders.Authorization = AuthenticationHeaderValue.Parse(h.Value);
            else
                client.DefaultRequestHeaders.TryAddWithoutValidation(h.Name, h.Value);
        }

        if (string.IsNullOrWhiteSpace(source.HeadersJson)) return;
        try
        {
            var headers = JsonSerializer.Deserialize<Dictionary<string, string>>(source.HeadersJson);
            if (headers is null) return;
            foreach (var (k, v) in headers)
            {
                if (source.Headers.Any(x => x.Name.Equals(k, StringComparison.OrdinalIgnoreCase)))
                    continue;
                if (k.Equals("Authorization", StringComparison.OrdinalIgnoreCase))
                    client.DefaultRequestHeaders.Authorization = AuthenticationHeaderValue.Parse(v);
                else
                    client.DefaultRequestHeaders.TryAddWithoutValidation(k, v);
            }
        }
        catch (Exception ex)
        {
            logger?.LogWarning(ex, "Invalid HeadersJson for data source {Id}", source.Id);
        }
    }
}
