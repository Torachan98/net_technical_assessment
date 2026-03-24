using MonitoringDashboard.Api.Domain.Entities;

namespace MonitoringDashboard.Api.Repositories;

public interface IDataSourceRepository
{
    Task<DataSource?> GetTrackedWithHeadersAsync(Guid userId, Guid id, CancellationToken ct);
    Task<DataSource?> GetNoTrackingWithHeadersAsync(Guid userId, Guid id, CancellationToken ct);
    Task<IReadOnlyList<DataSource>> ListNoTrackingWithHeadersAsync(Guid userId, CancellationToken ct);
    Task<bool> ExistsForUserAsync(Guid userId, Guid id, CancellationToken ct);
    Task<DataSourceSnapshot?> GetLatestSuccessfulSnapshotAsync(Guid dataSourceId, CancellationToken ct);
    Task<DataSourceSnapshot?> GetLatestSnapshotAsync(Guid dataSourceId, CancellationToken ct);
    Task<IReadOnlyList<DataSourceSnapshot>> ListSnapshotsAsync(Guid dataSourceId, int take, int skip, CancellationToken ct);
    Task<bool> IsUsedByAnyWidgetAsync(Guid dataSourceId, CancellationToken ct);
    void Add(DataSource entity);
    void Remove(DataSource entity);
    Task ReloadHeadersAsync(DataSource trackedEntity, CancellationToken ct);
}
