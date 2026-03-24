using System.Collections.Concurrent;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using MonitoringDashboard.Api.Data;
using MonitoringDashboard.Api.Domain;
using MonitoringDashboard.Api.Domain.Entities;
using MonitoringDashboard.Api.Hubs;

namespace MonitoringDashboard.Api.Services;

public class DataSourceCollectorHostedService(IServiceScopeFactory scopeFactory, ILogger<DataSourceCollectorHostedService> logger)
    : BackgroundService
{
    private static readonly ConcurrentDictionary<Guid, SemaphoreSlim> Locks = new();

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        await Task.Delay(TimeSpan.FromSeconds(3), stoppingToken);
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await CollectDueAsync(stoppingToken);
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Collector loop failed");
            }

            try
            {
                await Task.Delay(TimeSpan.FromSeconds(5), stoppingToken);
            }
            catch (OperationCanceledException)
            {
                break;
            }
        }
    }

    private async Task CollectDueAsync(CancellationToken ct)
    {
        using var scope = scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var now = DateTimeOffset.UtcNow;

        var ids = await db.DataSources.AsNoTracking()
            .Where(s => s.IsEnabled && s.Type == DataSourceType.RestJson)
            .Select(s => new { s.Id, s.RefreshIntervalSeconds, s.LastFetchedAt })
            .ToListAsync(ct);

        foreach (var row in ids)
        {
            var interval = TimeSpan.FromSeconds(Math.Max(5, row.RefreshIntervalSeconds));
            var due = row.LastFetchedAt is null || now - row.LastFetchedAt.Value >= interval;
            if (!due) continue;

            var sem = Locks.GetOrAdd(row.Id, _ => new SemaphoreSlim(1, 1));
            if (!await sem.WaitAsync(0, ct))
                continue;

            try
            {
                await CollectOneAsync(scopeFactory, row.Id, ct);
            }
            catch (Exception ex)
            {
                logger.LogWarning(ex, "Collect failed for source {Id}", row.Id);
            }
            finally
            {
                sem.Release();
            }
        }
    }

    private static async Task CollectOneAsync(IServiceScopeFactory scopeFactory, Guid sourceId, CancellationToken ct)
    {
        using var scope = scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var fetch = scope.ServiceProvider.GetRequiredService<IDataSourceFetchService>();
        var hub = scope.ServiceProvider.GetRequiredService<IHubContext<MonitoringHub>>();

        var src = await db.DataSources.Include(s => s.Headers).FirstOrDefaultAsync(s => s.Id == sourceId, ct);
        if (src is null || !src.IsEnabled || src.Type != DataSourceType.RestJson)
            return;

        var start = DateTimeOffset.UtcNow;
        var rules = MappingRulesExtractor.Parse(src.MappingRulesJson);
        var result = await fetch.FetchAsync(src, ct);
        var durationMs = (int)Math.Clamp((DateTimeOffset.UtcNow - start).TotalMilliseconds, 0, int.MaxValue);

        var snapshot = new DataSourceSnapshot
        {
            Id = Guid.NewGuid(),
            DataSourceId = src.Id,
            CollectedAt = result.FetchedAt,
            DurationMs = durationMs
        };

        var success = result.Error is null && result.Payload.HasValue;
        snapshot.Success = success;

        if (success)
        {
            var payloadEl = result.Payload!.Value;
            snapshot.HttpStatusCode = 200;
            var raw = payloadEl.GetRawText();
            if (raw.Length > 1_000_000)
                raw = raw[..1_000_000] + "\n\"truncated\":true";
            snapshot.RawPayloadJson = raw;

            var (label, value, ts) = MappingRulesExtractor.Extract(rules, payloadEl);
            snapshot.MappedLabel = label;
            snapshot.MappedValue = value;
            snapshot.MappedTimestamp = ts;

            src.LastErrorMessage = null;
            src.LastSuccessAt = result.FetchedAt;
        }
        else
        {
            snapshot.Success = false;
            snapshot.ErrorMessage = result.Error ?? "Empty or invalid response";
            snapshot.RawPayloadJson = null;
            src.LastErrorMessage = snapshot.ErrorMessage;
        }

        src.LastFetchedAt = result.FetchedAt;
        src.UpdatedAt = DateTimeOffset.UtcNow;

        db.DataSourceSnapshots.Add(snapshot);
        await db.SaveChangesAsync(ct);

        await hub.Clients.Group($"user:{src.UserId}").SendAsync("snapshotUpdated", new
        {
            sourceId = src.Id,
            snapshotId = snapshot.Id,
            collectedAt = snapshot.CollectedAt,
            success = snapshot.Success,
            error = snapshot.ErrorMessage,
            mappedValues = new
            {
                label = snapshot.MappedLabel,
                value = snapshot.MappedValue,
                timestamp = snapshot.MappedTimestamp
            }
        }, ct);
    }
}
