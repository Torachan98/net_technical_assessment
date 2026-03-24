using MediatR;

namespace MonitoringDashboard.Api.Events;

public record DashboardCreatedNotification(Guid DashboardId, Guid UserId) : INotification;

public record DataSourceChangedNotification(Guid DataSourceId, Guid UserId, string ChangeKind) : INotification;

public record WidgetChangedNotification(Guid WidgetId, Guid DashboardId, Guid UserId, string ChangeKind) : INotification;
