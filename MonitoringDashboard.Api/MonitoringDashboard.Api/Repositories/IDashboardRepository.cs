using MonitoringDashboard.Api.Domain.Entities;
using MonitoringDashboard.Api.DTOs;

namespace MonitoringDashboard.Api.Repositories;

public interface IDashboardRepository
{
    Task<IReadOnlyList<DashboardSummaryDto>> ListSummariesAsync(Guid userId, CancellationToken ct);
    Task<Dashboard?> GetDetailWithWidgetsAsync(Guid userId, Guid dashboardId, CancellationToken ct);
    Task<Dashboard?> GetTrackedAsync(Guid userId, Guid dashboardId, CancellationToken ct);
    Task<bool> UserOwnsDashboardAsync(Guid userId, Guid dashboardId, CancellationToken ct);
    void Add(Dashboard entity);
    void Remove(Dashboard entity);
}
