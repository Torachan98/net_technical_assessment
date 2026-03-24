using MonitoringDashboard.Api.Domain.Entities;
using MonitoringDashboard.Api.Repositories;
using MonitoringDashboard.Api.Tests.Helpers;

namespace MonitoringDashboard.Api.Tests.Repositories;

public class UserRepositoryTests
{
    [Fact]
    public async Task GetByUsernameAsync_returns_user_when_exists()
    {
        await using var db = InMemoryDbContextFactory.Create();
        var user = new AppUser
        {
            Id = Guid.NewGuid(),
            Username = "alice",
            PasswordHash = "hash",
            CreatedAt = DateTimeOffset.UtcNow
        };
        db.Users.Add(user);
        await db.SaveChangesAsync();

        var repo = new UserRepository(db);
        var found = await repo.GetByUsernameAsync("alice", CancellationToken.None);

        Assert.NotNull(found);
        Assert.Equal(user.Id, found.Id);
    }

    [Fact]
    public async Task GetByUsernameAsync_returns_null_when_missing()
    {
        await using var db = InMemoryDbContextFactory.Create();
        var repo = new UserRepository(db);
        var found = await repo.GetByUsernameAsync("nobody", CancellationToken.None);
        Assert.Null(found);
    }
}
