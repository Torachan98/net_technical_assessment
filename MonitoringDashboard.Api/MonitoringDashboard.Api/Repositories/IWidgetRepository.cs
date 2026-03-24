using MonitoringDashboard.Api.Domain.Entities;
using MonitoringDashboard.Api.DTOs;

namespace MonitoringDashboard.Api.Repositories;

public interface IWidgetRepository
{
    Task<IReadOnlyList<WidgetDto>> ListForDashboardAsync(Guid dashboardId, CancellationToken ct);
    Task<Widget?> GetTrackedWithDashboardAsync(Guid widgetId, Guid userId, CancellationToken ct);
    void Add(Widget entity);
    void Remove(Widget entity);
}
