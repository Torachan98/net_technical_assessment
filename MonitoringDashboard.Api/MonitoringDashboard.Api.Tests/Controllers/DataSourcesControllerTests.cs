using Microsoft.AspNetCore.Mvc;
using MonitoringDashboard.Api.Business;
using MonitoringDashboard.Api.Controllers;
using MonitoringDashboard.Api.Domain;
using MonitoringDashboard.Api.DTOs;
using MonitoringDashboard.Api.Tests.Helpers;
using Moq;

namespace MonitoringDashboard.Api.Tests.Controllers;

public class DataSourcesControllerTests
{
    [Fact]
    public async Task List_returns_Ok_with_dtos()
    {
        var userId = Guid.NewGuid();
        var svc = new Mock<IDataSourceService>();
        svc.Setup(x => x.ListAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<DataSourceDto>
            {
                new()
                {
                    Id = Guid.NewGuid(),
                    Name = "S1",
                    Type = DataSourceType.Mock,
                    FieldMappingJson = "{}",
                    MappingRulesJson = "{}",
                    RefreshIntervalSeconds = 30
                }
            });

        var controller = new DataSourcesController(svc.Object);
        ControllerTestHelper.SetUser(controller, userId);

        var actionResult = await controller.List(CancellationToken.None);
        var ok = Assert.IsType<OkObjectResult>(actionResult.Result);
        var list = Assert.IsAssignableFrom<IReadOnlyList<DataSourceDto>>(ok.Value);
        Assert.Single(list!);
    }

    [Fact]
    public async Task Delete_returns_BadRequest_when_service_returns_error()
    {
        var userId = Guid.NewGuid();
        var id = Guid.NewGuid();
        var svc = new Mock<IDataSourceService>();
        svc.Setup(x => x.DeleteAsync(userId, id, It.IsAny<CancellationToken>()))
            .ReturnsAsync((false, "Cannot delete a data source that is still used by widgets."));

        var controller = new DataSourcesController(svc.Object);
        ControllerTestHelper.SetUser(controller, userId);

        var actionResult = await controller.Delete(id, CancellationToken.None);
        Assert.IsType<BadRequestObjectResult>(actionResult);
    }
}
