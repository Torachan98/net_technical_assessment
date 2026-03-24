using System.Text.Json;
using MediatR;
using MonitoringDashboard.Api.Domain;
using MonitoringDashboard.Api.Domain.Entities;
using MonitoringDashboard.Api.DTOs;
using MonitoringDashboard.Api.Events;
using MonitoringDashboard.Api.Repositories;
using MonitoringDashboard.Api.Services;

namespace MonitoringDashboard.Api.Business;

public sealed class DataSourceService(
    IDataSourceRepository dataSources,
    IUnitOfWork unitOfWork,
    IDataSourceFetchService fetchService,
    IMediator mediator) : IDataSourceService
{
    public async Task<IReadOnlyList<DataSourceDto>> ListAsync(Guid userId, CancellationToken ct)
    {
        var list = await dataSources.ListNoTrackingWithHeadersAsync(userId, ct);
        return list.Select(Map).ToList();
    }

    public async Task<DataSourceDto?> GetAsync(Guid userId, Guid id, CancellationToken ct)
    {
        var src = await dataSources.GetNoTrackingWithHeadersAsync(userId, id, ct);
        return src is null ? null : Map(src);
    }

    public async Task<DataSourceDataResponse?> FetchDataAsync(Guid userId, Guid id, CancellationToken ct)
    {
        var src = await dataSources.GetNoTrackingWithHeadersAsync(userId, id, ct);
        if (src is null)
            return null;

        if (src.Type == DataSourceType.Mock)
        {
            var live = await fetchService.FetchAsync(src, ct);
            return EnrichMapped(live, src);
        }

        var latest = await dataSources.GetLatestSuccessfulSnapshotAsync(id, ct);
        if (latest is not null)
        {
            using var doc = JsonDocument.Parse(latest.RawPayloadJson!);
            var rules = MappingRulesExtractor.Parse(src.MappingRulesJson);
            var (label, value, ts) = MappingRulesExtractor.Extract(rules, doc.RootElement);
            return new DataSourceDataResponse
            {
                FetchedAt = latest.CollectedAt,
                Error = null,
                Payload = doc.RootElement.Clone(),
                SnapshotId = latest.Id,
                FromSnapshot = true,
                MappedValues = new MappedValuesDto { Label = label, Value = value, Timestamp = ts }
            };
        }

        var fallback = await fetchService.FetchAsync(src, ct);
        return EnrichMapped(fallback, src);
    }

    public async Task<DataSourceLatestDto?> LatestAsync(Guid userId, Guid id, CancellationToken ct)
    {
        var src = await dataSources.GetNoTrackingWithHeadersAsync(userId, id, ct);
        if (src is null)
            return null;

        var snap = await dataSources.GetLatestSnapshotAsync(id, ct);

        JsonElement? payload = null;
        if (snap?.RawPayloadJson is not null)
        {
            using var doc = JsonDocument.Parse(snap.RawPayloadJson);
            payload = doc.RootElement.Clone();
        }

        return new DataSourceLatestDto
        {
            Snapshot = snap is null ? null : MapSnapshot(snap, src.Id),
            Payload = payload
        };
    }

    public async Task<IReadOnlyList<DataSourceSnapshotDto>?> SnapshotsAsync(
        Guid userId, Guid id, int take, int skip, CancellationToken ct)
    {
        var owns = await dataSources.ExistsForUserAsync(userId, id, ct);
        if (!owns)
            return null;

        take = Math.Clamp(take, 1, 200);
        skip = Math.Max(0, skip);

        var list = await dataSources.ListSnapshotsAsync(id, take, skip, ct);
        return list.Select(s => MapSnapshot(s, id)).ToList();
    }

    public async Task<DataSourceDataResponse?> TestAsync(Guid userId, Guid id, CancellationToken ct)
    {
        var src = await dataSources.GetNoTrackingWithHeadersAsync(userId, id, ct);
        if (src is null)
            return null;

        var live = await fetchService.FetchAsync(src, ct);
        return EnrichMapped(live, src);
    }

    public async Task<(DataSourceDto? Dto, string? Error)> CreateAsync(
        Guid userId, UpsertDataSourceRequest request, CancellationToken ct)
    {
        var err = ValidateUpsert(request);
        if (err is not null)
            return (null, err);

        var now = DateTimeOffset.UtcNow;
        var entity = new DataSource
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Name = request.Name.Trim(),
            Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim(),
            IsEnabled = request.IsEnabled,
            Type = request.Type,
            EndpointUrl = string.IsNullOrWhiteSpace(request.EndpointUrl) ? null : request.EndpointUrl.Trim(),
            HttpMethod = request.Type == DataSourceType.RestJson ? HttpMethodKind.Get : request.HttpMethod,
            HeadersJson = string.IsNullOrWhiteSpace(request.HeadersJson) ? null : request.HeadersJson,
            RefreshIntervalSeconds = request.RefreshIntervalSeconds,
            FieldMappingJson = string.IsNullOrWhiteSpace(request.FieldMappingJson) ? "{}" : request.FieldMappingJson,
            MappingRulesJson = string.IsNullOrWhiteSpace(request.MappingRulesJson) ? "{}" : request.MappingRulesJson,
            MockPayloadJson = string.IsNullOrWhiteSpace(request.MockPayloadJson) ? null : request.MockPayloadJson,
            CreatedAt = now,
            UpdatedAt = now
        };
        SyncHeaders(entity, request.Headers ?? new List<DataSourceHeaderDto>());
        dataSources.Add(entity);
        await unitOfWork.SaveChangesAsync(ct);
        await dataSources.ReloadHeadersAsync(entity, ct);
        await mediator.Publish(new DataSourceChangedNotification(entity.Id, userId, "created"), ct);
        return (Map(entity), null);
    }

    public async Task<(DataSourceDto? Dto, string? Error)> UpdateAsync(
        Guid userId, Guid id, UpsertDataSourceRequest request, CancellationToken ct)
    {
        var err = ValidateUpsert(request);
        if (err is not null)
            return (null, err);

        var entity = await dataSources.GetTrackedWithHeadersAsync(userId, id, ct);
        if (entity is null)
            return (null, null);

        entity.Name = request.Name.Trim();
        entity.Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim();
        entity.IsEnabled = request.IsEnabled;
        entity.Type = request.Type;
        entity.EndpointUrl = string.IsNullOrWhiteSpace(request.EndpointUrl) ? null : request.EndpointUrl.Trim();
        entity.HttpMethod = request.Type == DataSourceType.RestJson ? HttpMethodKind.Get : request.HttpMethod;
        entity.HeadersJson = string.IsNullOrWhiteSpace(request.HeadersJson) ? null : request.HeadersJson;
        entity.RefreshIntervalSeconds = request.RefreshIntervalSeconds;
        entity.FieldMappingJson = string.IsNullOrWhiteSpace(request.FieldMappingJson) ? "{}" : request.FieldMappingJson;
        entity.MappingRulesJson = string.IsNullOrWhiteSpace(request.MappingRulesJson) ? "{}" : request.MappingRulesJson;
        entity.MockPayloadJson = string.IsNullOrWhiteSpace(request.MockPayloadJson) ? null : request.MockPayloadJson;
        entity.UpdatedAt = DateTimeOffset.UtcNow;

        entity.Headers.Clear();
        SyncHeaders(entity, request.Headers ?? new List<DataSourceHeaderDto>());
        await unitOfWork.SaveChangesAsync(ct);
        await dataSources.ReloadHeadersAsync(entity, ct);
        await mediator.Publish(new DataSourceChangedNotification(entity.Id, userId, "updated"), ct);
        return (Map(entity), null);
    }

    public async Task<(bool Deleted, string? Error)> DeleteAsync(Guid userId, Guid id, CancellationToken ct)
    {
        var entity = await dataSources.GetTrackedWithHeadersAsync(userId, id, ct);
        if (entity is null)
            return (false, null);

        if (await dataSources.IsUsedByAnyWidgetAsync(id, ct))
            return (false, "Cannot delete a data source that is still used by widgets.");

        dataSources.Remove(entity);
        await unitOfWork.SaveChangesAsync(ct);
        await mediator.Publish(new DataSourceChangedNotification(id, userId, "deleted"), ct);
        return (true, null);
    }

    private static string? ValidateUpsert(UpsertDataSourceRequest request)
    {
        if (request.Type == DataSourceType.RestJson)
        {
            if (string.IsNullOrWhiteSpace(request.EndpointUrl))
                return "Endpoint URL is required for REST data sources.";
            if (request.HttpMethod != HttpMethodKind.Get)
                return "Only HTTP GET is supported.";
        }

        if (request.Type == DataSourceType.Mock && string.IsNullOrWhiteSpace(request.MockPayloadJson))
            return "Mock JSON payload is required for mock data sources.";
        return null;
    }

    private static void SyncHeaders(DataSource entity, List<DataSourceHeaderDto> headers)
    {
        foreach (var h in headers)
        {
            if (string.IsNullOrWhiteSpace(h.Name)) continue;
            entity.Headers.Add(new DataSourceHeader
            {
                Id = Guid.NewGuid(),
                DataSourceId = entity.Id,
                Name = h.Name.Trim(),
                Value = h.Value ?? ""
            });
        }
    }

    private static DataSourceDataResponse EnrichMapped(DataSourceDataResponse live, DataSource src)
    {
        if (live.Error is not null || !live.Payload.HasValue)
            return live;
        var rules = MappingRulesExtractor.Parse(src.MappingRulesJson);
        var (label, value, ts) = MappingRulesExtractor.Extract(rules, live.Payload.Value);
        live.MappedValues = new MappedValuesDto { Label = label, Value = value, Timestamp = ts };
        return live;
    }

    private static DataSourceDto Map(DataSource s) => new()
    {
        Id = s.Id,
        Name = s.Name,
        Description = s.Description,
        IsEnabled = s.IsEnabled,
        Type = s.Type,
        EndpointUrl = s.EndpointUrl,
        HttpMethod = s.HttpMethod,
        HeadersJson = s.HeadersJson,
        Headers = s.Headers.OrderBy(h => h.Name).Select(h => new DataSourceHeaderDto { Name = h.Name, Value = h.Value }).ToList(),
        RefreshIntervalSeconds = s.RefreshIntervalSeconds,
        FieldMappingJson = s.FieldMappingJson,
        MappingRulesJson = s.MappingRulesJson,
        MockPayloadJson = s.MockPayloadJson,
        LastFetchedAt = s.LastFetchedAt,
        LastSuccessAt = s.LastSuccessAt,
        LastErrorMessage = s.LastErrorMessage
    };

    private static DataSourceSnapshotDto MapSnapshot(DataSourceSnapshot s, Guid dataSourceId) => new()
    {
        Id = s.Id,
        DataSourceId = dataSourceId,
        CollectedAt = s.CollectedAt,
        Success = s.Success,
        HttpStatusCode = s.HttpStatusCode,
        ErrorMessage = s.ErrorMessage,
        RawPayloadJson = s.RawPayloadJson,
        MappedValues = new MappedValuesDto
        {
            Label = s.MappedLabel,
            Value = s.MappedValue,
            Timestamp = s.MappedTimestamp
        },
        DurationMs = s.DurationMs
    };
}
