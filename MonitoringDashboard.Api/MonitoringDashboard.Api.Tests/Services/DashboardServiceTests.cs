using MediatR;
using MonitoringDashboard.Api.Business;
using MonitoringDashboard.Api.Domain.Entities;
using MonitoringDashboard.Api.DTOs;
using MonitoringDashboard.Api.Events;
using MonitoringDashboard.Api.Repositories;
using Moq;

namespace MonitoringDashboard.Api.Tests.Services;

public class DashboardServiceTests
{
    [Fact]
    public async Task CreateAsync_adds_dashboard_saves_and_publishes_notification()
    {
        var userId = Guid.NewGuid();
        var dashRepo = new Mock<IDashboardRepository>();
        var uow = new Mock<IUnitOfWork>();
        uow.Setup(x => x.SaveChangesAsync(It.IsAny<CancellationToken>())).ReturnsAsync(1);
        var mediator = new Mock<IMediator>();
        mediator
            .Setup(x => x.Publish(It.IsAny<INotification>(), It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask);

        var sut = new DashboardService(dashRepo.Object, uow.Object, mediator.Object);
        var created = await sut.CreateAsync(userId, new CreateDashboardRequest { Name = "  My board  " }, CancellationToken.None);

        Assert.NotNull(created);
        Assert.Equal("My board", created.Name);
        dashRepo.Verify(x => x.Add(It.Is<Dashboard>(d => d.Name == "My board" && d.UserId == userId)), Times.Once);
        uow.Verify(x => x.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
        mediator.Verify(
            x => x.Publish(It.Is<DashboardCreatedNotification>(n => n.UserId == userId && n.DashboardId == created.Id), It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Fact]
    public async Task GetAsync_returns_null_when_dashboard_missing()
    {
        var dashRepo = new Mock<IDashboardRepository>();
        dashRepo.Setup(x => x.GetDetailWithWidgetsAsync(It.IsAny<Guid>(), It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((Dashboard?)null);
        var uow = new Mock<IUnitOfWork>();
        var mediator = new Mock<IMediator>();

        var sut = new DashboardService(dashRepo.Object, uow.Object, mediator.Object);
        var result = await sut.GetAsync(Guid.NewGuid(), Guid.NewGuid(), CancellationToken.None);

        Assert.Null(result);
    }
}
