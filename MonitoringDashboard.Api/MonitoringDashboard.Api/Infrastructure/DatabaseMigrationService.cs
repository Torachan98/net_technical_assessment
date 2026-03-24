using Microsoft.EntityFrameworkCore;
using MonitoringDashboard.Api.Data;

namespace MonitoringDashboard.Api.Infrastructure;

public interface IDatabaseMigrationService
{
    Task ApplyPendingMigrationsAsync(CancellationToken cancellationToken = default);
}

public sealed class DatabaseMigrationService(AppDbContext db, ILogger<DatabaseMigrationService> logger)
    : IDatabaseMigrationService
{
    public async Task ApplyPendingMigrationsAsync(CancellationToken cancellationToken = default)
    {
        var provider = db.Database.ProviderName ?? "unknown";
        var applied = await db.Database.GetAppliedMigrationsAsync(cancellationToken);
        var pending = await db.Database.GetPendingMigrationsAsync(cancellationToken);

        logger.LogInformation(
            "Database provider: {Provider}. Applied migrations: {AppliedCount}. Pending: {PendingCount}.",
            provider,
            applied.Count(),
            pending.Count());

        if (pending.Any())
            logger.LogInformation("Pending migrations: {Pending}", string.Join(", ", pending));

        await db.Database.MigrateAsync(cancellationToken);

        var allApplied = await db.Database.GetAppliedMigrationsAsync(cancellationToken);
        var last = allApplied.LastOrDefault();
        if (last is not null)
            logger.LogInformation("Database schema is up to date; latest migration: {Migration}", last);
    }
}
