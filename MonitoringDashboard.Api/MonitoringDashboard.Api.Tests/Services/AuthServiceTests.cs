using MonitoringDashboard.Api.Business;
using MonitoringDashboard.Api.Domain.Entities;
using MonitoringDashboard.Api.DTOs;
using MonitoringDashboard.Api.Repositories;
using MonitoringDashboard.Api.Services;
using Moq;

namespace MonitoringDashboard.Api.Tests.Services;

public class AuthServiceTests
{
    [Fact]
    public async Task LoginAsync_returns_response_when_credentials_valid()
    {
        var password = "Secret1!";
        var hash = BCrypt.Net.BCrypt.HashPassword(password);
        var user = new AppUser
        {
            Id = Guid.NewGuid(),
            Username = "tester",
            PasswordHash = hash,
            CreatedAt = DateTimeOffset.UtcNow
        };
        var users = new Mock<IUserRepository>();
        users.Setup(x => x.GetByUsernameAsync("tester", It.IsAny<CancellationToken>())).ReturnsAsync(user);
        var jwt = new Mock<IJwtTokenService>();
        var expires = DateTimeOffset.UtcNow.AddHours(1);
        jwt.Setup(x => x.CreateToken(user)).Returns(("jwt-token", expires));

        var sut = new AuthService(users.Object, jwt.Object);
        var result = await sut.LoginAsync(new LoginRequest { Username = "tester", Password = password }, CancellationToken.None);

        Assert.NotNull(result);
        Assert.Equal("jwt-token", result.Token);
        Assert.Equal("tester", result.Username);
        Assert.Equal(expires, result.ExpiresAt);
    }

    [Fact]
    public async Task LoginAsync_returns_null_when_password_invalid()
    {
        var user = new AppUser
        {
            Id = Guid.NewGuid(),
            Username = "tester",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("right"),
            CreatedAt = DateTimeOffset.UtcNow
        };
        var users = new Mock<IUserRepository>();
        users.Setup(x => x.GetByUsernameAsync("tester", It.IsAny<CancellationToken>())).ReturnsAsync(user);
        var jwt = new Mock<IJwtTokenService>();

        var sut = new AuthService(users.Object, jwt.Object);
        var result = await sut.LoginAsync(new LoginRequest { Username = "tester", Password = "wrong" }, CancellationToken.None);

        Assert.Null(result);
        jwt.Verify(x => x.CreateToken(It.IsAny<AppUser>()), Times.Never);
    }
}
