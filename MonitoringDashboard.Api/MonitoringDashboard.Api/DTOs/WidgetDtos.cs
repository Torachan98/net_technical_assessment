using System.ComponentModel.DataAnnotations;
using MonitoringDashboard.Api.Domain;

namespace MonitoringDashboard.Api.DTOs;

public class WidgetDto
{
    public Guid Id { get; set; }
    public Guid DashboardId { get; set; }
    public Guid DataSourceId { get; set; }
    /// <summary>REST widgets update via SignalR; mock sources are not collected server-side.</summary>
    public DataSourceType DataSourceType { get; set; }
    public string Title { get; set; } = string.Empty;
    public WidgetType WidgetType { get; set; }
    public int RefreshIntervalSeconds { get; set; }
    public string MappingJson { get; set; } = "{}";
    public string? ThresholdJson { get; set; }
    public int SortOrder { get; set; }
}

public class UpsertWidgetRequest
{
    [Required, MaxLength(256)]
    public string Title { get; set; } = string.Empty;

    [Required]
    public Guid DataSourceId { get; set; }

    [Required]
    public WidgetType WidgetType { get; set; }

    [Range(0, 3600)]
    public int RefreshIntervalSeconds { get; set; }

    /// <summary>Omit or leave empty to use the default mapping for the widget type.</summary>
    public string? MappingJson { get; set; }

    public string? ThresholdJson { get; set; }

    public int SortOrder { get; set; }
}
