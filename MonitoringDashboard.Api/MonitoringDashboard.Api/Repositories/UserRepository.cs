using Microsoft.EntityFrameworkCore;
using MonitoringDashboard.Api.Data;
using MonitoringDashboard.Api.Domain.Entities;

namespace MonitoringDashboard.Api.Repositories;

public sealed class UserRepository(AppDbContext db) : IUserRepository
{
    public Task<AppUser?> GetByUsernameAsync(string username, CancellationToken ct) =>
        db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Username == username, ct);
}
