using MonitoringDashboard.Api.Domain;
using MonitoringDashboard.Api.Domain.Entities;
using MonitoringDashboard.Api.Repositories;
using MonitoringDashboard.Api.Tests.Helpers;

namespace MonitoringDashboard.Api.Tests.Repositories;

public class DataSourceRepositoryTests
{
    [Fact]
    public async Task ExistsForUserAsync_returns_expected()
    {
        await using var db = InMemoryDbContextFactory.Create();
        var userId = Guid.NewGuid();
        var dsId = Guid.NewGuid();
        var now = DateTimeOffset.UtcNow;
        db.Users.Add(new AppUser { Id = userId, Username = "u", PasswordHash = "h", CreatedAt = now });
        db.DataSources.Add(new DataSource
        {
            Id = dsId,
            UserId = userId,
            Name = "DS",
            Type = DataSourceType.Mock,
            MockPayloadJson = "{}",
            RefreshIntervalSeconds = 30,
            FieldMappingJson = "{}",
            MappingRulesJson = "{}",
            CreatedAt = now,
            UpdatedAt = now
        });
        await db.SaveChangesAsync();

        var repo = new DataSourceRepository(db);
        Assert.True(await repo.ExistsForUserAsync(userId, dsId, CancellationToken.None));
        Assert.False(await repo.ExistsForUserAsync(Guid.NewGuid(), dsId, CancellationToken.None));
    }

    [Fact]
    public async Task IsUsedByAnyWidgetAsync_returns_true_when_widget_references_source()
    {
        await using var db = InMemoryDbContextFactory.Create();
        var userId = Guid.NewGuid();
        var dashId = Guid.NewGuid();
        var dsId = Guid.NewGuid();
        var now = DateTimeOffset.UtcNow;

        db.Users.Add(new AppUser { Id = userId, Username = "u", PasswordHash = "h", CreatedAt = now });
        db.DataSources.Add(new DataSource
        {
            Id = dsId,
            UserId = userId,
            Name = "DS",
            Type = DataSourceType.Mock,
            MockPayloadJson = "{}",
            RefreshIntervalSeconds = 30,
            FieldMappingJson = "{}",
            MappingRulesJson = "{}",
            CreatedAt = now,
            UpdatedAt = now
        });
        db.Dashboards.Add(new Dashboard
        {
            Id = dashId,
            UserId = userId,
            Name = "D",
            CreatedAt = now,
            UpdatedAt = now
        });
        db.Widgets.Add(new Widget
        {
            Id = Guid.NewGuid(),
            DashboardId = dashId,
            DataSourceId = dsId,
            Title = "W",
            WidgetType = WidgetType.KpiCard,
            RefreshIntervalSeconds = 30,
            MappingJson = "{}",
            SortOrder = 0,
            CreatedAt = now,
            UpdatedAt = now
        });
        await db.SaveChangesAsync();

        var repo = new DataSourceRepository(db);
        Assert.True(await repo.IsUsedByAnyWidgetAsync(dsId, CancellationToken.None));
    }
}
