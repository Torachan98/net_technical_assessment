using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MonitoringDashboard.Api.Business;
using MonitoringDashboard.Api.DTOs;
using MonitoringDashboard.Api.Extensions;

namespace MonitoringDashboard.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/data-sources")]
public class DataSourcesController(IDataSourceService dataSources) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<DataSourceDto>>> List(CancellationToken ct)
    {
        var userId = User.GetUserId();
        var list = await dataSources.ListAsync(userId, ct);
        return Ok(list);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<DataSourceDto>> Get(Guid id, CancellationToken ct)
    {
        var userId = User.GetUserId();
        var src = await dataSources.GetAsync(userId, id, ct);
        if (src is null)
            return NotFound();
        return Ok(src);
    }

    /// <summary>Latest payload for widgets: prefers stored snapshot for REST sources; mock uses inline JSON.</summary>
    [HttpGet("{id:guid}/data")]
    public async Task<ActionResult<DataSourceDataResponse>> FetchData(Guid id, CancellationToken ct)
    {
        var userId = User.GetUserId();
        var result = await dataSources.FetchDataAsync(userId, id, ct);
        if (result is null)
            return NotFound();
        return Ok(result);
    }

    [HttpGet("{id:guid}/latest")]
    public async Task<ActionResult<DataSourceLatestDto>> Latest(Guid id, CancellationToken ct)
    {
        var userId = User.GetUserId();
        var result = await dataSources.LatestAsync(userId, id, ct);
        if (result is null)
            return NotFound();
        return Ok(result);
    }

    [HttpGet("{id:guid}/snapshots")]
    public async Task<ActionResult<IReadOnlyList<DataSourceSnapshotDto>>> Snapshots(
        Guid id, [FromQuery] int take = 50, [FromQuery] int skip = 0, CancellationToken ct = default)
    {
        var userId = User.GetUserId();
        var list = await dataSources.SnapshotsAsync(userId, id, take, skip, ct);
        if (list is null)
            return NotFound();
        return Ok(list);
    }

    [HttpPost("{id:guid}/test")]
    public async Task<ActionResult<DataSourceDataResponse>> Test(Guid id, CancellationToken ct)
    {
        var userId = User.GetUserId();
        var result = await dataSources.TestAsync(userId, id, ct);
        if (result is null)
            return NotFound();
        return Ok(result);
    }

    [HttpPost]
    public async Task<ActionResult<DataSourceDto>> Create([FromBody] UpsertDataSourceRequest request, CancellationToken ct)
    {
        var userId = User.GetUserId();
        var (dto, error) = await dataSources.CreateAsync(userId, request, ct);
        if (error is not null)
            return BadRequest(new { message = error });
        return CreatedAtAction(nameof(Get), new { id = dto!.Id }, dto);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<DataSourceDto>> Update(Guid id, [FromBody] UpsertDataSourceRequest request, CancellationToken ct)
    {
        var userId = User.GetUserId();
        var (dto, error) = await dataSources.UpdateAsync(userId, id, request, ct);
        if (dto is null && error is null)
            return NotFound();
        if (error is not null)
            return BadRequest(new { message = error });
        return Ok(dto);
    }

    [HttpDelete("{id:guid}")]
    public async Task<ActionResult> Delete(Guid id, CancellationToken ct)
    {
        var userId = User.GetUserId();
        var (deleted, error) = await dataSources.DeleteAsync(userId, id, ct);
        if (!deleted && error is null)
            return NotFound();
        if (error is not null)
            return BadRequest(new { message = error });
        return NoContent();
    }
}
