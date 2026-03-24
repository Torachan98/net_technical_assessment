using System.ComponentModel.DataAnnotations;

namespace MonitoringDashboard.Api.DTOs;

public class DashboardSummaryDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public DateTimeOffset UpdatedAt { get; set; }
    public int WidgetCount { get; set; }
}

public class CreateDashboardRequest
{
    [Required, MaxLength(256)]
    public string Name { get; set; } = string.Empty;
}

public class RenameDashboardRequest
{
    [Required, MaxLength(256)]
    public string Name { get; set; } = string.Empty;
}

public class DashboardDetailDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public DateTimeOffset UpdatedAt { get; set; }
    public List<WidgetDto> Widgets { get; set; } = new();
}
