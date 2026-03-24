using MediatR;

namespace MonitoringDashboard.Api.Events;

public sealed class DashboardCreatedLoggingHandler(ILogger<DashboardCreatedLoggingHandler> logger)
    : INotificationHandler<DashboardCreatedNotification>
{
    public Task Handle(DashboardCreatedNotification notification, CancellationToken cancellationToken)
    {
        logger.LogInformation(
            "Domain event: dashboard {DashboardId} created for user {UserId}",
            notification.DashboardId,
            notification.UserId);
        return Task.CompletedTask;
    }
}

public sealed class DataSourceChangedLoggingHandler(ILogger<DataSourceChangedLoggingHandler> logger)
    : INotificationHandler<DataSourceChangedNotification>
{
    public Task Handle(DataSourceChangedNotification notification, CancellationToken cancellationToken)
    {
        logger.LogInformation(
            "Domain event: data source {DataSourceId} {ChangeKind} for user {UserId}",
            notification.DataSourceId,
            notification.ChangeKind,
            notification.UserId);
        return Task.CompletedTask;
    }
}

public sealed class WidgetChangedLoggingHandler(ILogger<WidgetChangedLoggingHandler> logger)
    : INotificationHandler<WidgetChangedNotification>
{
    public Task Handle(WidgetChangedNotification notification, CancellationToken cancellationToken)
    {
        logger.LogInformation(
            "Domain event: widget {WidgetId} on dashboard {DashboardId} {ChangeKind} for user {UserId}",
            notification.WidgetId,
            notification.DashboardId,
            notification.ChangeKind,
            notification.UserId);
        return Task.CompletedTask;
    }
}
