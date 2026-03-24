using Microsoft.EntityFrameworkCore;
using MonitoringDashboard.Api.Domain.Entities;
using MonitoringDashboard.Api.Repositories;
using MonitoringDashboard.Api.Tests.Helpers;

namespace MonitoringDashboard.Api.Tests.UnitOfWork;

public class EfUnitOfWorkTests
{
    [Fact]
    public async Task SaveChangesAsync_persists_tracked_entities()
    {
        await using var db = InMemoryDbContextFactory.Create();
        var uow = new EfUnitOfWork(db);
        var user = new AppUser
        {
            Id = Guid.NewGuid(),
            Username = "unit_work_user",
            PasswordHash = "hash",
            CreatedAt = DateTimeOffset.UtcNow
        };
        db.Users.Add(user);
        var written = await uow.SaveChangesAsync();
        Assert.Equal(1, written);
        Assert.Equal(1, await db.Users.CountAsync());
    }
}
