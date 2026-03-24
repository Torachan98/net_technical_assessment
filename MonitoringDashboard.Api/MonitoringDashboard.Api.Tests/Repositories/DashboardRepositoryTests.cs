using MonitoringDashboard.Api.Domain.Entities;
using MonitoringDashboard.Api.Repositories;
using MonitoringDashboard.Api.Tests.Helpers;

namespace MonitoringDashboard.Api.Tests.Repositories;

public class DashboardRepositoryTests
{
    [Fact]
    public async Task ListSummariesAsync_returns_dashboards_for_user_ordered_by_UpdatedAt()
    {
        await using var db = InMemoryDbContextFactory.Create();
        var userId = Guid.NewGuid();
        var now = DateTimeOffset.UtcNow;
        var older = now.AddHours(-1);
        db.Users.Add(new AppUser { Id = userId, Username = "u", PasswordHash = "h", CreatedAt = now });
        var dash1 = new Dashboard
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Name = "Older",
            CreatedAt = older,
            UpdatedAt = older
        };
        var dash2 = new Dashboard
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Name = "Newer",
            CreatedAt = now,
            UpdatedAt = now
        };
        db.Dashboards.AddRange(dash1, dash2);
        await db.SaveChangesAsync();

        var repo = new DashboardRepository(db);
        var list = await repo.ListSummariesAsync(userId, CancellationToken.None);

        Assert.Equal(2, list.Count);
        Assert.Equal("Newer", list[0].Name);
        Assert.Equal("Older", list[1].Name);
    }

    [Fact]
    public async Task UserOwnsDashboardAsync_returns_true_when_dashboard_belongs_to_user()
    {
        await using var db = InMemoryDbContextFactory.Create();
        var userId = Guid.NewGuid();
        var dashId = Guid.NewGuid();
        var now = DateTimeOffset.UtcNow;
        db.Users.Add(new AppUser { Id = userId, Username = "u", PasswordHash = "h", CreatedAt = now });
        db.Dashboards.Add(new Dashboard
        {
            Id = dashId,
            UserId = userId,
            Name = "Mine",
            CreatedAt = now,
            UpdatedAt = now
        });
        await db.SaveChangesAsync();

        var repo = new DashboardRepository(db);
        Assert.True(await repo.UserOwnsDashboardAsync(userId, dashId, CancellationToken.None));
        Assert.False(await repo.UserOwnsDashboardAsync(Guid.NewGuid(), dashId, CancellationToken.None));
    }
}
