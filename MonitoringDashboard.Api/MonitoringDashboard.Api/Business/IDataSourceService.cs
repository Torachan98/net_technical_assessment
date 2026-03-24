using MonitoringDashboard.Api.DTOs;

namespace MonitoringDashboard.Api.Business;

public interface IDataSourceService
{
    Task<IReadOnlyList<DataSourceDto>> ListAsync(Guid userId, CancellationToken ct);
    Task<DataSourceDto?> GetAsync(Guid userId, Guid id, CancellationToken ct);
    Task<DataSourceDataResponse?> FetchDataAsync(Guid userId, Guid id, CancellationToken ct);
    Task<DataSourceLatestDto?> LatestAsync(Guid userId, Guid id, CancellationToken ct);
    Task<IReadOnlyList<DataSourceSnapshotDto>?> SnapshotsAsync(Guid userId, Guid id, int take, int skip, CancellationToken ct);
    Task<DataSourceDataResponse?> TestAsync(Guid userId, Guid id, CancellationToken ct);
    Task<(DataSourceDto? Dto, string? Error)> CreateAsync(Guid userId, UpsertDataSourceRequest request, CancellationToken ct);
    Task<(DataSourceDto? Dto, string? Error)> UpdateAsync(Guid userId, Guid id, UpsertDataSourceRequest request, CancellationToken ct);
    Task<(bool Deleted, string? Error)> DeleteAsync(Guid userId, Guid id, CancellationToken ct);
}
