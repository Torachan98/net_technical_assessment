using MonitoringDashboard.Api.Domain;
using MonitoringDashboard.Api.Domain.Entities;
using MonitoringDashboard.Api.Repositories;
using MonitoringDashboard.Api.Tests.Helpers;

namespace MonitoringDashboard.Api.Tests.Repositories;

public class WidgetRepositoryTests
{
    [Fact]
    public async Task ListForDashboardAsync_returns_widgets_with_data_source_type()
    {
        await using var db = InMemoryDbContextFactory.Create();
        var userId = Guid.NewGuid();
        var dashId = Guid.NewGuid();
        var dsId = Guid.NewGuid();
        var wId = Guid.NewGuid();
        var now = DateTimeOffset.UtcNow;

        db.Users.Add(new AppUser { Id = userId, Username = "u", PasswordHash = "h", CreatedAt = now });
        db.DataSources.Add(new DataSource
        {
            Id = dsId,
            UserId = userId,
            Name = "Mock DS",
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
            Id = wId,
            DashboardId = dashId,
            DataSourceId = dsId,
            Title = "W1",
            WidgetType = WidgetType.KpiCard,
            RefreshIntervalSeconds = 30,
            MappingJson = "{}",
            SortOrder = 0,
            CreatedAt = now,
            UpdatedAt = now
        });
        await db.SaveChangesAsync();

        var repo = new WidgetRepository(db);
        var list = await repo.ListForDashboardAsync(dashId, CancellationToken.None);

        Assert.Single(list);
        Assert.Equal(DataSourceType.Mock, list[0].DataSourceType);
        Assert.Equal("W1", list[0].Title);
    }
}
