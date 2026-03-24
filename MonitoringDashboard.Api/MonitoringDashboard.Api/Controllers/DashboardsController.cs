using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MonitoringDashboard.Api.Business;
using MonitoringDashboard.Api.DTOs;
using MonitoringDashboard.Api.Extensions;

namespace MonitoringDashboard.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class DashboardsController(IDashboardService dashboards) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<DashboardSummaryDto>>> List(CancellationToken ct)
    {
        var userId = User.GetUserId();
        var items = await dashboards.ListAsync(userId, ct);
        return Ok(items);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<DashboardDetailDto>> Get(Guid id, CancellationToken ct)
    {
        var userId = User.GetUserId();
        var dash = await dashboards.GetAsync(userId, id, ct);
        if (dash is null)
            return NotFound();
        return Ok(dash);
    }

    [HttpPost]
    public async Task<ActionResult<DashboardSummaryDto>> Create([FromBody] CreateDashboardRequest request, CancellationToken ct)
    {
        var userId = User.GetUserId();
        var created = await dashboards.CreateAsync(userId, request, ct);
        return CreatedAtAction(nameof(Get), new { id = created!.Id }, created);
    }

    [HttpPatch("{id:guid}")]
    public async Task<ActionResult> Rename(Guid id, [FromBody] RenameDashboardRequest request, CancellationToken ct)
    {
        var userId = User.GetUserId();
        var ok = await dashboards.RenameAsync(userId, id, request, ct);
        if (!ok)
            return NotFound();
        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    public async Task<ActionResult> Delete(Guid id, CancellationToken ct)
    {
        var userId = User.GetUserId();
        var ok = await dashboards.DeleteAsync(userId, id, ct);
        if (!ok)
            return NotFound();
        return NoContent();
    }
}
