using System.Security.Claims;

namespace MonitoringDashboard.Api.Extensions;

public static class ClaimsExtensions
{
    public static Guid GetUserId(this ClaimsPrincipal user)
    {
        var id =
            user.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? user.FindFirstValue("sub")
            ?? user.FindFirstValue(ClaimTypes.Name);
        if (id is null || !Guid.TryParse(id, out var guid))
            throw new UnauthorizedAccessException("Invalid user context.");
        return guid;
    }
}
