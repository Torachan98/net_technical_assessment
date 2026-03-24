using System.ComponentModel.DataAnnotations;

namespace MonitoringDashboard.Api.DTOs;

public class LoginRequest
{
    [Required, MaxLength(128)]
    public string Username { get; set; } = string.Empty;

    [Required, MaxLength(256)]
    public string Password { get; set; } = string.Empty;
}

public class LoginResponse
{
    public string Token { get; set; } = string.Empty;
    public DateTimeOffset ExpiresAt { get; set; }
    public string Username { get; set; } = string.Empty;
}
