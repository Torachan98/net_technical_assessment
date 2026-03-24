using MediatR;
using MonitoringDashboard.Api.Domain.Entities;
using MonitoringDashboard.Api.DTOs;
using MonitoringDashboard.Api.Events;
using MonitoringDashboard.Api.Repositories;

namespace MonitoringDashboard.Api.Business;

public sealed class DashboardService(
    IDashboardRepository dashboards,
    IUnitOfWork unitOfWork,
    IMediator mediator) : IDashboardService
{
    public Task<IReadOnlyList<DashboardSummaryDto>> ListAsync(Guid userId, CancellationToken ct) =>
        dashboards.ListSummariesAsync(userId, ct);

    public async Task<DashboardDetailDto?> GetAsync(Guid userId, Guid id, CancellationToken ct)
    {
        var dash = await dashboards.GetDetailWithWidgetsAsync(userId, id, ct);
        if (dash is null)
            return null;

        return new DashboardDetailDto
        {
            Id = dash.Id,
            Name = dash.Name,
            UpdatedAt = dash.UpdatedAt,
            Widgets = dash.Widgets.Select(MapWidget).ToList()
        };
    }

    public async Task<DashboardSummaryDto?> CreateAsync(Guid userId, CreateDashboardRequest request, CancellationToken ct)
    {
        var now = DateTimeOffset.UtcNow;
        var entity = new Dashboard
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Name = request.Name.Trim(),
            CreatedAt = now,
            UpdatedAt = now
        };
        dashboards.Add(entity);
        await unitOfWork.SaveChangesAsync(ct);
        await mediator.Publish(new DashboardCreatedNotification(entity.Id, userId), ct);
        return new DashboardSummaryDto
        {
            Id = entity.Id,
            Name = entity.Name,
            UpdatedAt = entity.UpdatedAt,
            WidgetCount = 0
        };
    }

    public async Task<bool> RenameAsync(Guid userId, Guid id, RenameDashboardRequest request, CancellationToken ct)
    {
        var entity = await dashboards.GetTrackedAsync(userId, id, ct);
        if (entity is null)
            return false;
        entity.Name = request.Name.Trim();
        entity.UpdatedAt = DateTimeOffset.UtcNow;
        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }

    public async Task<bool> DeleteAsync(Guid userId, Guid id, CancellationToken ct)
    {
        var entity = await dashboards.GetTrackedAsync(userId, id, ct);
        if (entity is null)
            return false;
        dashboards.Remove(entity);
        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }

    private static WidgetDto MapWidget(Widget w) => new()
    {
        Id = w.Id,
        DashboardId = w.DashboardId,
        DataSourceId = w.DataSourceId,
        DataSourceType = w.DataSource.Type,
        Title = w.Title,
        WidgetType = w.WidgetType,
        RefreshIntervalSeconds = w.RefreshIntervalSeconds,
        MappingJson = w.MappingJson,
        ThresholdJson = w.ThresholdJson,
        SortOrder = w.SortOrder
    };
}
