using MonitoringDashboard.Api.DTOs;

namespace MonitoringDashboard.Api.Business;

public interface IDashboardService
{
    Task<IReadOnlyList<DashboardSummaryDto>> ListAsync(Guid userId, CancellationToken ct);
    Task<DashboardDetailDto?> GetAsync(Guid userId, Guid id, CancellationToken ct);
    Task<DashboardSummaryDto?> CreateAsync(Guid userId, CreateDashboardRequest request, CancellationToken ct);
    Task<bool> RenameAsync(Guid userId, Guid id, RenameDashboardRequest request, CancellationToken ct);
    Task<bool> DeleteAsync(Guid userId, Guid id, CancellationToken ct);
}
