using Microsoft.AspNetCore.Mvc;
using MonitoringDashboard.Api.Business;
using MonitoringDashboard.Api.Controllers;
using MonitoringDashboard.Api.DTOs;
using Moq;

namespace MonitoringDashboard.Api.Tests.Controllers;

public class AuthControllerTests
{
    [Fact]
    public async Task Login_returns_Ok_with_body_when_service_succeeds()
    {
        var auth = new Mock<IAuthService>();
        var expected = new LoginResponse
        {
            Token = "t",
            Username = "u",
            ExpiresAt = DateTimeOffset.UtcNow.AddHours(1)
        };
        auth.Setup(x => x.LoginAsync(It.IsAny<LoginRequest>(), It.IsAny<CancellationToken>())).ReturnsAsync(expected);

        var controller = new AuthController(auth.Object);
        var actionResult = await controller.Login(new LoginRequest { Username = "u", Password = "p" }, CancellationToken.None);

        var ok = Assert.IsType<OkObjectResult>(actionResult.Result);
        var body = Assert.IsType<LoginResponse>(ok.Value);
        Assert.Equal("t", body.Token);
    }

    [Fact]
    public async Task Login_returns_Unauthorized_when_service_returns_null()
    {
        var auth = new Mock<IAuthService>();
        auth.Setup(x => x.LoginAsync(It.IsAny<LoginRequest>(), It.IsAny<CancellationToken>())).ReturnsAsync((LoginResponse?)null);

        var controller = new AuthController(auth.Object);
        var actionResult = await controller.Login(new LoginRequest { Username = "u", Password = "bad" }, CancellationToken.None);

        Assert.IsType<UnauthorizedObjectResult>(actionResult.Result);
    }
}
