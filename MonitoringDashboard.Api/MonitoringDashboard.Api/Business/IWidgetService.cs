using MonitoringDashboard.Api.DTOs;

namespace MonitoringDashboard.Api.Business;

public interface IWidgetService
{
    Task<IReadOnlyList<WidgetDto>?> ListAsync(Guid userId, Guid dashboardId, CancellationToken ct);
    Task<(WidgetDto? Dto, string? Error)> CreateAsync(Guid userId, Guid dashboardId, UpsertWidgetRequest request, CancellationToken ct);
    Task<(WidgetDto? Dto, string? Error)> UpdateAsync(Guid userId, Guid widgetId, UpsertWidgetRequest request, CancellationToken ct);
    Task<bool> DeleteAsync(Guid userId, Guid widgetId, CancellationToken ct);
}
