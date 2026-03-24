using MonitoringDashboard.Api.Domain;

namespace MonitoringDashboard.Api.Domain.Entities;

public class Widget
{
    public Guid Id { get; set; }
    public Guid DashboardId { get; set; }
    public Guid DataSourceId { get; set; }
    public string Title { get; set; } = string.Empty;
    public WidgetType WidgetType { get; set; }
    public int RefreshIntervalSeconds { get; set; }
    public string MappingJson { get; set; } = "{}";
    public string? ThresholdJson { get; set; }
    public int SortOrder { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }

    public Dashboard Dashboard { get; set; } = null!;
    public DataSource DataSource { get; set; } = null!;
}
