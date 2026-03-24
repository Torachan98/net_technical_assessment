using Microsoft.EntityFrameworkCore;
using MonitoringDashboard.Api.Domain;
using MonitoringDashboard.Api.Domain.Entities;

namespace MonitoringDashboard.Api.Data;

public static class DbInitializer
{
    public static async Task SeedAsync(AppDbContext db, ILogger logger, CancellationToken ct = default)
    {
        if (await db.Users.AnyAsync(ct))
            return;

        const int refreshSeconds = 15;

        var mockMetricsJson = """
            {
              "metrics": { "cpu": 72, "memory": 58, "latencyMs": 120 },
              "series": {
                "points": [
                  { "t": "09:00", "v": 40 },
                  { "t": "10:00", "v": 55 },
                  { "t": "11:00", "v": 62 },
                  { "t": "12:00", "v": 71 },
                  { "t": "13:00", "v": 68 }
                ]
              },
              "rows": [
                { "region": "US-East", "rps": 1240, "errors": 3 },
                { "region": "EU-West", "rps": 890, "errors": 1 },
                { "region": "APAC", "rps": 640, "errors": 0 }
              ]
            }
            """;

        var mockServiceJson = """
            {
              "status": "degraded",
              "message": "Elevated queue depth on worker-2",
              "uptimeHours": 168
            }
            """;

        var mockKpiJson = """
            {
              "id": 1,
              "title": "Add a REST data source in Data sources, then point widgets at it."
            }
            """;

        var userId = Guid.NewGuid();
        var user = new AppUser
        {
            Id = userId,
            Username = "demo",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Demo123!"),
            CreatedAt = DateTimeOffset.UtcNow
        };
        db.Users.Add(user);

        var dashMonitoringId = Guid.NewGuid();
        var dashSalesId = Guid.NewGuid();

        var dsMockMetricsId = Guid.NewGuid();
        var dsMockServiceId = Guid.NewGuid();
        var dsMockKpiId = Guid.NewGuid();
        var dsRestExampleId = Guid.NewGuid();

        db.DataSources.AddRange(
            new DataSource
            {
                Id = dsMockMetricsId,
                UserId = userId,
                Name = "Demo metrics (mock — replace with REST from the app)",
                Description = "Inline JSON for layout demos.",
                IsEnabled = true,
                Type = DataSourceType.Mock,
                EndpointUrl = null,
                HttpMethod = HttpMethodKind.Get,
                HeadersJson = null,
                RefreshIntervalSeconds = refreshSeconds,
                FieldMappingJson = """{"root":"$"}""",
                MappingRulesJson = "{}",
                MockPayloadJson = mockMetricsJson,
                CreatedAt = DateTimeOffset.UtcNow,
                UpdatedAt = DateTimeOffset.UtcNow
            },
            new DataSource
            {
                Id = dsMockServiceId,
                UserId = userId,
                Name = "Demo service health (mock)",
                Description = null,
                IsEnabled = true,
                Type = DataSourceType.Mock,
                RefreshIntervalSeconds = refreshSeconds,
                FieldMappingJson = "{}",
                MappingRulesJson = "{}",
                MockPayloadJson = mockServiceJson,
                CreatedAt = DateTimeOffset.UtcNow,
                UpdatedAt = DateTimeOffset.UtcNow
            },
            new DataSource
            {
                Id = dsMockKpiId,
                UserId = userId,
                Name = "Demo KPI (mock)",
                Description = null,
                IsEnabled = true,
                Type = DataSourceType.Mock,
                RefreshIntervalSeconds = refreshSeconds,
                FieldMappingJson = "{}",
                MappingRulesJson = "{}",
                MockPayloadJson = mockKpiJson,
                CreatedAt = DateTimeOffset.UtcNow,
                UpdatedAt = DateTimeOffset.UtcNow
            },
            new DataSource
            {
                Id = dsRestExampleId,
                UserId = userId,
                Name = "Sample public API (JSONPlaceholder)",
                Description = "Background collector stores JSON snapshots; SignalR pushes updates.",
                IsEnabled = true,
                Type = DataSourceType.RestJson,
                EndpointUrl = "https://jsonplaceholder.typicode.com/posts/1",
                HttpMethod = HttpMethodKind.Get,
                HeadersJson = null,
                RefreshIntervalSeconds = 60,
                FieldMappingJson = "{}",
                MappingRulesJson = """{"labelField":"title","valueField":"id"}""",
                MockPayloadJson = null,
                CreatedAt = DateTimeOffset.UtcNow,
                UpdatedAt = DateTimeOffset.UtcNow
            });

        db.Dashboards.AddRange(
            new Dashboard
            {
                Id = dashMonitoringId,
                UserId = userId,
                Name = "Monitoring",
                CreatedAt = DateTimeOffset.UtcNow,
                UpdatedAt = DateTimeOffset.UtcNow
            },
            new Dashboard
            {
                Id = dashSalesId,
                UserId = userId,
                Name = "Customer experience",
                CreatedAt = DateTimeOffset.UtcNow,
                UpdatedAt = DateTimeOffset.UtcNow
            });

        var now = DateTimeOffset.UtcNow;
        db.Widgets.AddRange(
            new Widget
            {
                Id = Guid.NewGuid(),
                DashboardId = dashMonitoringId,
                DataSourceId = dsMockMetricsId,
                Title = "CPU utilization",
                WidgetType = WidgetType.KpiCard,
                RefreshIntervalSeconds = refreshSeconds,
                MappingJson = """{"valuePath":"metrics.cpu"}""",
                ThresholdJson = """{"warn":70,"critical":85}""",
                SortOrder = 0,
                CreatedAt = now,
                UpdatedAt = now
            },
            new Widget
            {
                Id = Guid.NewGuid(),
                DashboardId = dashMonitoringId,
                DataSourceId = dsMockMetricsId,
                Title = "Request latency (ms)",
                WidgetType = WidgetType.KpiCard,
                RefreshIntervalSeconds = refreshSeconds,
                MappingJson = """{"valuePath":"metrics.latencyMs"}""",
                ThresholdJson = """{"warn":100,"critical":200}""",
                SortOrder = 1,
                CreatedAt = now,
                UpdatedAt = now
            },
            new Widget
            {
                Id = Guid.NewGuid(),
                DashboardId = dashMonitoringId,
                DataSourceId = dsMockMetricsId,
                Title = "Traffic trend",
                WidgetType = WidgetType.LineChart,
                RefreshIntervalSeconds = refreshSeconds,
                MappingJson = """{}""",
                SortOrder = 2,
                CreatedAt = now,
                UpdatedAt = now
            },
            new Widget
            {
                Id = Guid.NewGuid(),
                DashboardId = dashMonitoringId,
                DataSourceId = dsMockMetricsId,
                Title = "Regional traffic",
                WidgetType = WidgetType.Table,
                RefreshIntervalSeconds = refreshSeconds,
                MappingJson = """{"rowsPath":"rows"}""",
                SortOrder = 3,
                CreatedAt = now,
                UpdatedAt = now
            },
            new Widget
            {
                Id = Guid.NewGuid(),
                DashboardId = dashMonitoringId,
                DataSourceId = dsMockServiceId,
                Title = "Service status",
                WidgetType = WidgetType.StatusCard,
                RefreshIntervalSeconds = refreshSeconds,
                MappingJson = """{"statePath":"status","labelPath":"message"}""",
                ThresholdJson = null,
                SortOrder = 4,
                CreatedAt = now,
                UpdatedAt = now
            },
            new Widget
            {
                Id = Guid.NewGuid(),
                DashboardId = dashMonitoringId,
                DataSourceId = dsRestExampleId,
                Title = "Live public API (post id)",
                WidgetType = WidgetType.KpiCard,
                RefreshIntervalSeconds = 60,
                MappingJson = """{"valuePath":"id"}""",
                ThresholdJson = null,
                SortOrder = 5,
                CreatedAt = now,
                UpdatedAt = now
            },
            new Widget
            {
                Id = Guid.NewGuid(),
                DashboardId = dashSalesId,
                DataSourceId = dsMockKpiId,
                Title = "Sample KPI",
                WidgetType = WidgetType.KpiCard,
                RefreshIntervalSeconds = refreshSeconds,
                MappingJson = """{"valuePath":"id"}""",
                ThresholdJson = null,
                SortOrder = 0,
                CreatedAt = now,
                UpdatedAt = now
            });

        await db.SaveChangesAsync(ct);
        logger.LogInformation("Seeded demo user (demo / Demo123!), dashboards, data sources, and widgets.");
    }
}
