using MediatR;
using MonitoringDashboard.Api.Business;
using MonitoringDashboard.Api.Domain;
using MonitoringDashboard.Api.Domain.Entities;
using MonitoringDashboard.Api.Repositories;
using MonitoringDashboard.Api.Services;
using Moq;

namespace MonitoringDashboard.Api.Tests.Services;

public class DataSourceServiceTests
{
    [Fact]
    public async Task ListAsync_maps_repository_entities_to_dtos()
    {
        var userId = Guid.NewGuid();
        var now = DateTimeOffset.UtcNow;
        var ds = new DataSource
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Name = "Source 1",
            Type = DataSourceType.Mock,
            MockPayloadJson = "{}",
            RefreshIntervalSeconds = 30,
            FieldMappingJson = "{}",
            MappingRulesJson = "{}",
            CreatedAt = now,
            UpdatedAt = now
        };
        var repo = new Mock<IDataSourceRepository>();
        repo.Setup(x => x.ListNoTrackingWithHeadersAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<DataSource> { ds });
        var uow = new Mock<IUnitOfWork>();
        var fetch = new Mock<IDataSourceFetchService>();
        var mediator = new Mock<IMediator>();
        mediator.Setup(x => x.Publish(It.IsAny<INotification>(), It.IsAny<CancellationToken>())).Returns(Task.CompletedTask);

        var sut = new DataSourceService(repo.Object, uow.Object, fetch.Object, mediator.Object);
        var list = await sut.ListAsync(userId, CancellationToken.None);

        Assert.Single(list);
        Assert.Equal("Source 1", list[0].Name);
        Assert.Equal(ds.Id, list[0].Id);
    }

    [Fact]
    public async Task GetAsync_returns_null_when_missing()
    {
        var repo = new Mock<IDataSourceRepository>();
        repo.Setup(x => x.GetNoTrackingWithHeadersAsync(It.IsAny<Guid>(), It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((DataSource?)null);
        var uow = new Mock<IUnitOfWork>();
        var fetch = new Mock<IDataSourceFetchService>();
        var mediator = new Mock<IMediator>();

        var sut = new DataSourceService(repo.Object, uow.Object, fetch.Object, mediator.Object);
        var result = await sut.GetAsync(Guid.NewGuid(), Guid.NewGuid(), CancellationToken.None);

        Assert.Null(result);
    }
}
