using MonitoringDashboard.Api.Domain.Entities;

namespace MonitoringDashboard.Api.Services;

public interface IJwtTokenService
{
    (string Token, DateTimeOffset ExpiresAt) CreateToken(AppUser user);
}
