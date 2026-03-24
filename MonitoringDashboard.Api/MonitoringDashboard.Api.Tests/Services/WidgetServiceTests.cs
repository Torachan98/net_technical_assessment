using MediatR;
using MonitoringDashboard.Api.Business;
using MonitoringDashboard.Api.Domain;
using MonitoringDashboard.Api.Domain.Entities;
using MonitoringDashboard.Api.DTOs;
using MonitoringDashboard.Api.Repositories;
using Moq;

namespace MonitoringDashboard.Api.Tests.Services;

public class WidgetServiceTests
{
    [Fact]
    public async Task ListAsync_returns_null_when_user_does_not_own_dashboard()
    {
        var dashboards = new Mock<IDashboardRepository>();
        dashboards.Setup(x => x.UserOwnsDashboardAsync(It.IsAny<Guid>(), It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(false);
        var dataSources = new Mock<IDataSourceRepository>();
        var widgets = new Mock<IWidgetRepository>();
        var uow = new Mock<IUnitOfWork>();
        var mediator = new Mock<IMediator>();

        var sut = new WidgetService(dashboards.Object, dataSources.Object, widgets.Object, uow.Object, mediator.Object);
        var list = await sut.ListAsync(Guid.NewGuid(), Guid.NewGuid(), CancellationToken.None);

        Assert.Null(list);
    }

    [Fact]
    public async Task CreateAsync_returns_null_tuple_when_dashboard_not_found()
    {
        var dashboards = new Mock<IDashboardRepository>();
        dashboards.Setup(x => x.GetTrackedAsync(It.IsAny<Guid>(), It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((Dashboard?)null);
        var dataSources = new Mock<IDataSourceRepository>();
        var widgets = new Mock<IWidgetRepository>();
        var uow = new Mock<IUnitOfWork>();
        var mediator = new Mock<IMediator>();

        var sut = new WidgetService(dashboards.Object, dataSources.Object, widgets.Object, uow.Object, mediator.Object);
        var (dto, error) = await sut.CreateAsync(
            Guid.NewGuid(),
            Guid.NewGuid(),
            new UpsertWidgetRequest
            {
                Title = "T",
                DataSourceId = Guid.NewGuid(),
                WidgetType = WidgetType.KpiCard,
                RefreshIntervalSeconds = 30,
                SortOrder = 0
            },
            CancellationToken.None);

        Assert.Null(dto);
        Assert.Null(error);
    }
}
