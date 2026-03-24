using Microsoft.EntityFrameworkCore;
using MonitoringDashboard.Api.Data;
using MonitoringDashboard.Api.Domain.Entities;

namespace MonitoringDashboard.Api.Repositories;

public sealed class DataSourceRepository(AppDbContext db) : IDataSourceRepository
{
    public Task<DataSource?> GetTrackedWithHeadersAsync(Guid userId, Guid id, CancellationToken ct) =>
        db.DataSources.Include(s => s.Headers).FirstOrDefaultAsync(s => s.Id == id && s.UserId == userId, ct);

    public Task<DataSource?> GetNoTrackingWithHeadersAsync(Guid userId, Guid id, CancellationToken ct) =>
        db.DataSources.AsNoTracking()
            .Include(s => s.Headers)
            .FirstOrDefaultAsync(s => s.Id == id && s.UserId == userId, ct);

    public async Task<IReadOnlyList<DataSource>> ListNoTrackingWithHeadersAsync(Guid userId, CancellationToken ct)
    {
        var list = await db.DataSources.AsNoTracking()
            .Include(s => s.Headers)
            .Where(s => s.UserId == userId)
            .OrderBy(s => s.Name)
            .ToListAsync(ct);
        return list;
    }

    public Task<bool> ExistsForUserAsync(Guid userId, Guid id, CancellationToken ct) =>
        db.DataSources.AsNoTracking().AnyAsync(s => s.Id == id && s.UserId == userId, ct);

    public Task<DataSourceSnapshot?> GetLatestSuccessfulSnapshotAsync(Guid dataSourceId, CancellationToken ct) =>
        db.DataSourceSnapshots.AsNoTracking()
            .Where(s => s.DataSourceId == dataSourceId && s.Success && s.RawPayloadJson != null)
            .OrderByDescending(s => s.CollectedAt)
            .FirstOrDefaultAsync(ct);

    public Task<DataSourceSnapshot?> GetLatestSnapshotAsync(Guid dataSourceId, CancellationToken ct) =>
        db.DataSourceSnapshots.AsNoTracking()
            .Where(s => s.DataSourceId == dataSourceId)
            .OrderByDescending(s => s.CollectedAt)
            .FirstOrDefaultAsync(ct);

    public async Task<IReadOnlyList<DataSourceSnapshot>> ListSnapshotsAsync(Guid dataSourceId, int take, int skip, CancellationToken ct)
    {
        var list = await db.DataSourceSnapshots.AsNoTracking()
            .Where(s => s.DataSourceId == dataSourceId)
            .OrderByDescending(s => s.CollectedAt)
            .Skip(skip)
            .Take(take)
            .ToListAsync(ct);
        return list;
    }

    public Task<bool> IsUsedByAnyWidgetAsync(Guid dataSourceId, CancellationToken ct) =>
        db.Widgets.AnyAsync(w => w.DataSourceId == dataSourceId, ct);

    public void Add(DataSource entity) => db.DataSources.Add(entity);

    public void Remove(DataSource entity) => db.DataSources.Remove(entity);

    public Task ReloadHeadersAsync(DataSource trackedEntity, CancellationToken ct) =>
        db.Entry(trackedEntity).Collection(e => e.Headers).LoadAsync(ct);
}
