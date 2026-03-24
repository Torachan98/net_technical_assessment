using MonitoringDashboard.Api.Domain.Entities;
using MonitoringDashboard.Api.DTOs;

namespace MonitoringDashboard.Api.Services;

public interface IDataSourceFetchService
{
    Task<DataSourceDataResponse> FetchAsync(DataSource source, CancellationToken cancellationToken = default);
}
