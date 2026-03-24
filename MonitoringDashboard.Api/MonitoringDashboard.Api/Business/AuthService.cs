using MonitoringDashboard.Api.DTOs;
using MonitoringDashboard.Api.Repositories;
using MonitoringDashboard.Api.Services;

namespace MonitoringDashboard.Api.Business;

public sealed class AuthService(IUserRepository users, IJwtTokenService jwt) : IAuthService
{
    public async Task<LoginResponse?> LoginAsync(LoginRequest request, CancellationToken ct)
    {
        var user = await users.GetByUsernameAsync(request.Username, ct);
        if (user is null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            return null;

        var (token, expires) = jwt.CreateToken(user);
        return new LoginResponse
        {
            Token = token,
            ExpiresAt = expires,
            Username = user.Username
        };
    }
}
