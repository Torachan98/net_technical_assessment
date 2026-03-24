using System.ComponentModel.DataAnnotations;
using System.Text.Json;
using MonitoringDashboard.Api.Domain;

namespace MonitoringDashboard.Api.DTOs;

public class DataSourceHeaderDto
{
    [Required, MaxLength(256)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(4096)]
    public string Value { get; set; } = string.Empty;
}

public class DataSourceDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public bool IsEnabled { get; set; }
    public DataSourceType Type { get; set; }
    public string? EndpointUrl { get; set; }
    public HttpMethodKind HttpMethod { get; set; }
    public string? HeadersJson { get; set; }
    public IReadOnlyList<DataSourceHeaderDto> Headers { get; set; } = Array.Empty<DataSourceHeaderDto>();
    public int RefreshIntervalSeconds { get; set; }
    public string FieldMappingJson { get; set; } = "{}";
    public string MappingRulesJson { get; set; } = "{}";
    public string? MockPayloadJson { get; set; }
    public DateTimeOffset? LastFetchedAt { get; set; }
    public DateTimeOffset? LastSuccessAt { get; set; }
    public string? LastErrorMessage { get; set; }
}

public class UpsertDataSourceRequest
{
    [Required, MaxLength(256)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(512)]
    public string? Description { get; set; }

    public bool IsEnabled { get; set; } = true;

    [Required]
    public DataSourceType Type { get; set; }

    [MaxLength(2048)]
    public string? EndpointUrl { get; set; }

    public HttpMethodKind HttpMethod { get; set; } = HttpMethodKind.Get;

    public string? HeadersJson { get; set; }

    public List<DataSourceHeaderDto>? Headers { get; set; }

    [Range(5, 3600)]
    public int RefreshIntervalSeconds { get; set; } = 30;

    public string FieldMappingJson { get; set; } = "{}";

    public string MappingRulesJson { get; set; } = "{}";

    public string? MockPayloadJson { get; set; }
}

public class DataSourceDataResponse
{
    public DateTimeOffset FetchedAt { get; set; }
    public string? Error { get; set; }
    public JsonElement? Payload { get; set; }
    public Guid? SnapshotId { get; set; }
    public bool FromSnapshot { get; set; }
    public MappedValuesDto? MappedValues { get; set; }
}

public class MappedValuesDto
{
    public string? Label { get; set; }
    public string? Value { get; set; }
    public DateTimeOffset? Timestamp { get; set; }
}

public class DataSourceSnapshotDto
{
    public Guid Id { get; set; }
    public Guid DataSourceId { get; set; }
    public DateTimeOffset CollectedAt { get; set; }
    public bool Success { get; set; }
    public int? HttpStatusCode { get; set; }
    public string? ErrorMessage { get; set; }
    public string? RawPayloadJson { get; set; }
    public MappedValuesDto? MappedValues { get; set; }
    public int DurationMs { get; set; }
}

public class DataSourceLatestDto
{
    public DataSourceSnapshotDto? Snapshot { get; set; }
    public JsonElement? Payload { get; set; }
}
