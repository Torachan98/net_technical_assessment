using Microsoft.EntityFrameworkCore;
using MonitoringDashboard.Api.Data;
using MonitoringDashboard.Api.Domain.Entities;
using MonitoringDashboard.Api.DTOs;

namespace MonitoringDashboard.Api.Repositories;

public sealed class WidgetRepository(AppDbContext db) : IWidgetRepository
{
    public async Task<IReadOnlyList<WidgetDto>> ListForDashboardAsync(Guid dashboardId, CancellationToken ct)
    {
        var list = await db.Widgets.AsNoTracking()
            .Where(w => w.DashboardId == dashboardId)
            .OrderBy(w => w.SortOrder)
            .Select(w => new WidgetDto
            {
                Id = w.Id,
                DashboardId = w.DashboardId,
                DataSourceId = w.DataSourceId,
                DataSourceType = w.DataSource.Type,
                Title = w.Title,
                WidgetType = w.WidgetType,
                RefreshIntervalSeconds = w.RefreshIntervalSeconds,
                MappingJson = w.MappingJson,
                ThresholdJson = w.ThresholdJson,
                SortOrder = w.SortOrder
            })
            .ToListAsync(ct);
        return list;
    }

    public Task<Widget?> GetTrackedWithDashboardAsync(Guid widgetId, Guid userId, CancellationToken ct) =>
        db.Widgets
            .Include(w => w.Dashboard)
            .FirstOrDefaultAsync(w => w.Id == widgetId && w.Dashboard.UserId == userId, ct);

    public void Add(Widget entity) => db.Widgets.Add(entity);

    public void Remove(Widget entity) => db.Widgets.Remove(entity);
}
