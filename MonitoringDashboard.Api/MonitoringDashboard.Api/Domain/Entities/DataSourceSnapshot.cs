namespace MonitoringDashboard.Api.Domain.Entities;

/// <summary>Historical record of each collector run (success or failure).</summary>
public class DataSourceSnapshot
{
    public Guid Id { get; set; }
    public Guid DataSourceId { get; set; }
    public DateTimeOffset CollectedAt { get; set; }
    public bool Success { get; set; }
    public int? HttpStatusCode { get; set; }
    public string? ErrorMessage { get; set; }
    public string? RawPayloadJson { get; set; }
    public string? MappedLabel { get; set; }
    public string? MappedValue { get; set; }
    public DateTimeOffset? MappedTimestamp { get; set; }
    public int DurationMs { get; set; }

    public DataSource DataSource { get; set; } = null!;
}
