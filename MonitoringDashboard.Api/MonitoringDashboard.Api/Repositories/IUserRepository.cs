using MonitoringDashboard.Api.Domain.Entities;

namespace MonitoringDashboard.Api.Repositories;

public interface IUserRepository
{
    Task<AppUser?> GetByUsernameAsync(string username, CancellationToken ct);
}
