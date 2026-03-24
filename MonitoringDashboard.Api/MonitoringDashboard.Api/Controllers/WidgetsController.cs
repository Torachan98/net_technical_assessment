using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MonitoringDashboard.Api.Business;
using MonitoringDashboard.Api.DTOs;
using MonitoringDashboard.Api.Extensions;

namespace MonitoringDashboard.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class WidgetsController(IWidgetService widgets) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<WidgetDto>>> List([FromQuery] Guid dashboardId, CancellationToken ct)
    {
        var userId = User.GetUserId();
        var list = await widgets.ListAsync(userId, dashboardId, ct);
        if (list is null)
            return NotFound();
        return Ok(list);
    }

    [HttpPost]
    public async Task<ActionResult<WidgetDto>> Create([FromQuery] Guid dashboardId, [FromBody] UpsertWidgetRequest request, CancellationToken ct)
    {
        var userId = User.GetUserId();
        var (dto, error) = await widgets.CreateAsync(userId, dashboardId, request, ct);
        if (dto is null && error is null)
            return NotFound();
        if (error is not null)
            return BadRequest(new { message = error });
        return StatusCode(StatusCodes.Status201Created, dto);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<WidgetDto>> Update(Guid id, [FromBody] UpsertWidgetRequest request, CancellationToken ct)
    {
        var userId = User.GetUserId();
        var (dto, error) = await widgets.UpdateAsync(userId, id, request, ct);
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
        var ok = await widgets.DeleteAsync(userId, id, ct);
        if (!ok)
            return NotFound();
        return NoContent();
    }
}
