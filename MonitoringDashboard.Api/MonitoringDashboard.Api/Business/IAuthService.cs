using MonitoringDashboard.Api.DTOs;

namespace MonitoringDashboard.Api.Business;

public interface IAuthService
{
    Task<LoginResponse?> LoginAsync(LoginRequest request, CancellationToken ct);
}
