using Microsoft.AspNetCore.Mvc;
using MonitoringDashboard.Api.Business;
using MonitoringDashboard.Api.Controllers;
using MonitoringDashboard.Api.DTOs;
using MonitoringDashboard.Api.Tests.Helpers;
using Moq;

namespace MonitoringDashboard.Api.Tests.Controllers;

public class DashboardsControllerTests
{
    [Fact]
    public async Task List_returns_Ok_with_summaries()
    {
        var userId = Guid.NewGuid();
        var svc = new Mock<IDashboardService>();
        svc.Setup(x => x.ListAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<DashboardSummaryDto>
            {
                new()
                {
                    Id = Guid.NewGuid(),
                    Name = "D1",
                    UpdatedAt = DateTimeOffset.UtcNow,
                    WidgetCount = 0
                }
            });

        var controller = new DashboardsController(svc.Object);
        ControllerTestHelper.SetUser(controller, userId);

        var actionResult = await controller.List(CancellationToken.None);
        var ok = Assert.IsType<OkObjectResult>(actionResult.Result);
        var list = Assert.IsAssignableFrom<IReadOnlyList<DashboardSummaryDto>>(ok.Value);
        Assert.Single(list!);
    }

    [Fact]
    public async Task Get_returns_NotFound_when_service_returns_null()
    {
        var userId = Guid.NewGuid();
        var id = Guid.NewGuid();
        var svc = new Mock<IDashboardService>();
        svc.Setup(x => x.GetAsync(userId, id, It.IsAny<CancellationToken>())).ReturnsAsync((DashboardDetailDto?)null);

        var controller = new DashboardsController(svc.Object);
        ControllerTestHelper.SetUser(controller, userId);

        var actionResult = await controller.Get(id, CancellationToken.None);
        Assert.IsType<NotFoundResult>(actionResult.Result);
    }
}
