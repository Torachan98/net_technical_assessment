using Microsoft.EntityFrameworkCore;
using MonitoringDashboard.Api.Data;
using MonitoringDashboard.Api.Domain.Entities;
using MonitoringDashboard.Api.DTOs;

namespace MonitoringDashboard.Api.Repositories;

public sealed class DashboardRepository(AppDbContext db) : IDashboardRepository
{
    public async Task<IReadOnlyList<DashboardSummaryDto>> ListSummariesAsync(Guid userId, CancellationToken ct)
    {
        var list = await db.Dashboards
            .AsNoTracking()
            .Where(d => d.UserId == userId)
            .OrderByDescending(d => d.UpdatedAt)
            .Select(d => new DashboardSummaryDto
            {
                Id = d.Id,
                Name = d.Name,
                UpdatedAt = d.UpdatedAt,
                WidgetCount = d.Widgets.Count
            })
            .ToListAsync(ct);
        return list;
    }

    public Task<Dashboard?> GetDetailWithWidgetsAsync(Guid userId, Guid dashboardId, CancellationToken ct) =>
        db.Dashboards
            .AsNoTracking()
            .Include(d => d.Widgets.OrderBy(w => w.SortOrder))
            .ThenInclude(w => w.DataSource)
            .FirstOrDefaultAsync(d => d.Id == dashboardId && d.UserId == userId, ct);

    public Task<Dashboard?> GetTrackedAsync(Guid userId, Guid dashboardId, CancellationToken ct) =>
        db.Dashboards.FirstOrDefaultAsync(d => d.Id == dashboardId && d.UserId == userId, ct);

    public Task<bool> UserOwnsDashboardAsync(Guid userId, Guid dashboardId, CancellationToken ct) =>
        db.Dashboards.AnyAsync(d => d.Id == dashboardId && d.UserId == userId, ct);

    public void Add(Dashboard entity) => db.Dashboards.Add(entity);

    public void Remove(Dashboard entity) => db.Dashboards.Remove(entity);
}
