using MediatR;
using MonitoringDashboard.Api.Domain;
using MonitoringDashboard.Api.Domain.Entities;
using MonitoringDashboard.Api.DTOs;
using MonitoringDashboard.Api.Events;
using MonitoringDashboard.Api.Repositories;

namespace MonitoringDashboard.Api.Business;

public sealed class WidgetService(
    IDashboardRepository dashboards,
    IDataSourceRepository dataSources,
    IWidgetRepository widgets,
    IUnitOfWork unitOfWork,
    IMediator mediator) : IWidgetService
{
    public async Task<IReadOnlyList<WidgetDto>?> ListAsync(Guid userId, Guid dashboardId, CancellationToken ct)
    {
        var owns = await dashboards.UserOwnsDashboardAsync(userId, dashboardId, ct);
        if (!owns)
            return null;
        return await widgets.ListForDashboardAsync(dashboardId, ct);
    }

    public async Task<(WidgetDto? Dto, string? Error)> CreateAsync(
        Guid userId, Guid dashboardId, UpsertWidgetRequest request, CancellationToken ct)
    {
        var dash = await dashboards.GetTrackedAsync(userId, dashboardId, ct);
        if (dash is null)
            return (null, null);

        var ds = await dataSources.GetNoTrackingWithHeadersAsync(userId, request.DataSourceId, ct);
        if (ds is null)
            return (null, "Data source not found for this user.");

        var now = DateTimeOffset.UtcNow;
        var refresh = request.RefreshIntervalSeconds > 0 ? request.RefreshIntervalSeconds : ds.RefreshIntervalSeconds;
        var mappingJson = WidgetMappingDefaults.ShouldUseDefaultMapping(request.MappingJson)
            ? WidgetMappingDefaults.GetDefault(request.WidgetType)
            : request.MappingJson!.Trim();
        var entity = new Widget
        {
            Id = Guid.NewGuid(),
            DashboardId = dashboardId,
            DataSourceId = request.DataSourceId,
            Title = request.Title.Trim(),
            WidgetType = request.WidgetType,
            RefreshIntervalSeconds = refresh,
            MappingJson = mappingJson,
            ThresholdJson = string.IsNullOrWhiteSpace(request.ThresholdJson) ? null : request.ThresholdJson,
            SortOrder = request.SortOrder,
            CreatedAt = now,
            UpdatedAt = now
        };
        widgets.Add(entity);
        dash.UpdatedAt = now;
        await unitOfWork.SaveChangesAsync(ct);
        await mediator.Publish(new WidgetChangedNotification(entity.Id, dashboardId, userId, "created"), ct);
        return (Map(entity, ds.Type), null);
    }

    public async Task<(WidgetDto? Dto, string? Error)> UpdateAsync(
        Guid userId, Guid widgetId, UpsertWidgetRequest request, CancellationToken ct)
    {
        var entity = await widgets.GetTrackedWithDashboardAsync(widgetId, userId, ct);
        if (entity is null)
            return (null, null);

        var ds = await dataSources.GetNoTrackingWithHeadersAsync(userId, request.DataSourceId, ct);
        if (ds is null)
            return (null, "Data source not found for this user.");

        entity.DataSourceId = request.DataSourceId;
        entity.Title = request.Title.Trim();
        entity.WidgetType = request.WidgetType;
        entity.RefreshIntervalSeconds = request.RefreshIntervalSeconds > 0 ? request.RefreshIntervalSeconds : ds.RefreshIntervalSeconds;
        entity.MappingJson = ResolveMappingForUpdate(request.MappingJson, request.WidgetType, entity.MappingJson);
        entity.ThresholdJson = string.IsNullOrWhiteSpace(request.ThresholdJson) ? null : request.ThresholdJson;
        entity.SortOrder = request.SortOrder;
        entity.UpdatedAt = DateTimeOffset.UtcNow;
        entity.Dashboard.UpdatedAt = entity.UpdatedAt;
        await unitOfWork.SaveChangesAsync(ct);
        await mediator.Publish(new WidgetChangedNotification(entity.Id, entity.DashboardId, userId, "updated"), ct);
        return (Map(entity, ds.Type), null);
    }

    public async Task<bool> DeleteAsync(Guid userId, Guid widgetId, CancellationToken ct)
    {
        var entity = await widgets.GetTrackedWithDashboardAsync(widgetId, userId, ct);
        if (entity is null)
            return false;
        var dashboardId = entity.DashboardId;
        widgets.Remove(entity);
        entity.Dashboard.UpdatedAt = DateTimeOffset.UtcNow;
        await unitOfWork.SaveChangesAsync(ct);
        await mediator.Publish(new WidgetChangedNotification(widgetId, dashboardId, userId, "deleted"), ct);
        return true;
    }

    private static string ResolveMappingForUpdate(string? requestMapping, WidgetType widgetType, string current)
    {
        if (requestMapping is null)
            return current;
        return WidgetMappingDefaults.ShouldUseDefaultMapping(requestMapping)
            ? WidgetMappingDefaults.GetDefault(widgetType)
            : requestMapping.Trim();
    }

    private static WidgetDto Map(Widget w, DataSourceType dataSourceType) => new()
    {
        Id = w.Id,
        DashboardId = w.DashboardId,
        DataSourceId = w.DataSourceId,
        DataSourceType = dataSourceType,
        Title = w.Title,
        WidgetType = w.WidgetType,
        RefreshIntervalSeconds = w.RefreshIntervalSeconds,
        MappingJson = w.MappingJson,
        ThresholdJson = w.ThresholdJson,
        SortOrder = w.SortOrder
    };
}
