using MonitoringDashboard.Api.Domain;

namespace MonitoringDashboard.Api.Domain.Entities;

public class DataSource
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public bool IsEnabled { get; set; } = true;
    public DataSourceType Type { get; set; }
    public string? EndpointUrl { get; set; }
    public HttpMethodKind HttpMethod { get; set; } = HttpMethodKind.Get;
    public string? HeadersJson { get; set; }
    public int RefreshIntervalSeconds { get; set; } = 30;
    /// <summary>Widget-level JSON mapping (legacy / display hints).</summary>
    public string FieldMappingJson { get; set; } = "{}";
    /// <summary>Collector mapping: labelField, valueField, timestampField as dot paths.</summary>
    public string MappingRulesJson { get; set; } = "{}";
    public string? MockPayloadJson { get; set; }
    public DateTimeOffset? LastFetchedAt { get; set; }
    public DateTimeOffset? LastSuccessAt { get; set; }
    public string? LastErrorMessage { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }

    public AppUser User { get; set; } = null!;
    public ICollection<Widget> Widgets { get; set; } = new List<Widget>();
    public ICollection<DataSourceHeader> Headers { get; set; } = new List<DataSourceHeader>();
    public ICollection<DataSourceSnapshot> Snapshots { get; set; } = new List<DataSourceSnapshot>();
}
