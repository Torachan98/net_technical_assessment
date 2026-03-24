using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using MonitoringDashboard.Api.Data;
using MonitoringDashboard.Api.Extensions;

namespace MonitoringDashboard.Api.Hubs;

[Authorize]
public class MonitoringHub(IServiceScopeFactory scopeFactory) : Hub
{
    public override async Task OnConnectedAsync()
    {
        if (Context.User?.Identity?.IsAuthenticated == true)
        {
            var uid = Context.User.GetUserId();
            await Groups.AddToGroupAsync(Context.ConnectionId, $"user:{uid}");
        }

        await base.OnConnectedAsync();
    }

    /// <summary>Optional: subscribe only to a data source you own (for finer-grained clients).</summary>
    public async Task SubscribeSource(Guid sourceId)
    {
        using var scope = scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var userId = Context.User!.GetUserId();
        var ok = await db.DataSources.AsNoTracking().AnyAsync(s => s.Id == sourceId && s.UserId == userId);
        if (!ok)
            throw new HubException("Forbidden.");
        await Groups.AddToGroupAsync(Context.ConnectionId, $"source:{sourceId}");
    }
}
