using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Backend.Dtos;
using Backend.Services;

namespace Backend.Controllers;

[ApiController]
[Route("api/v1/alerts")]
[Authorize]
public class AlertController(IAlertService alertService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<AlertDto>>> GetUnreadAlerts()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                     ?? User.FindFirst("sub")?.Value;

        if (string.IsNullOrEmpty(userId))
            return Unauthorized();

        var alerts = await alertService.GetUnreadAlertsAsync(userId);
        return Ok(alerts);
    }

    [HttpPost("{id:guid}/read")]
    public async Task<ActionResult> MarkAlertRead(Guid id)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                     ?? User.FindFirst("sub")?.Value;

        if (string.IsNullOrEmpty(userId))
            return Unauthorized();

        await alertService.MarkAlertReadAsync(id, userId);
        return NoContent();
    }
}
