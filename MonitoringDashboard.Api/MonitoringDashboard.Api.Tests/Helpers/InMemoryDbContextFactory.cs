using Microsoft.EntityFrameworkCore;
using MonitoringDashboard.Api.Data;

namespace MonitoringDashboard.Api.Tests.Helpers;

public static class InMemoryDbContextFactory
{
    public static AppDbContext Create(string? databaseName = null)
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName ?? Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }
}
