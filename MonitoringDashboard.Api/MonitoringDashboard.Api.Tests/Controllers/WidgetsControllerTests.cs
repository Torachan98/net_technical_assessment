using Microsoft.AspNetCore.Mvc;
using MonitoringDashboard.Api.Business;
using MonitoringDashboard.Api.Controllers;
using MonitoringDashboard.Api.Domain;
using MonitoringDashboard.Api.DTOs;
using MonitoringDashboard.Api.Tests.Helpers;
using Moq;

namespace MonitoringDashboard.Api.Tests.Controllers;

public class WidgetsControllerTests
{
    [Fact]
    public async Task List_returns_NotFound_when_service_returns_null()
    {
        var userId = Guid.NewGuid();
        var dashId = Guid.NewGuid();
        var svc = new Mock<IWidgetService>();
        svc.Setup(x => x.ListAsync(userId, dashId, It.IsAny<CancellationToken>())).ReturnsAsync((IReadOnlyList<WidgetDto>?)null);

        var controller = new WidgetsController(svc.Object);
        ControllerTestHelper.SetUser(controller, userId);

        var actionResult = await controller.List(dashId, CancellationToken.None);
        Assert.IsType<NotFoundResult>(actionResult.Result);
    }

    [Fact]
    public async Task Create_returns_BadRequest_when_service_returns_error()
    {
        var userId = Guid.NewGuid();
        var dashId = Guid.NewGuid();
        var svc = new Mock<IWidgetService>();
        svc.Setup(x => x.CreateAsync(userId, dashId, It.IsAny<UpsertWidgetRequest>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((null, "Data source not found for this user."));

        var controller = new WidgetsController(svc.Object);
        ControllerTestHelper.SetUser(controller, userId);

        var actionResult = await controller.Create(
            dashId,
            new UpsertWidgetRequest
            {
                Title = "W",
                DataSourceId = Guid.NewGuid(),
                WidgetType = WidgetType.KpiCard,
                RefreshIntervalSeconds = 30,
                SortOrder = 0
            },
            CancellationToken.None);

        Assert.IsType<BadRequestObjectResult>(actionResult.Result);
    }
}
