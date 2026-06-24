using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Backend.Dtos;
using Backend.Services;

namespace Backend.Controllers;

[ApiController]
[Route("api/v1/exceptions")]
[Authorize(Roles = "QualificationsTeam,Admin")]
public class ExceptionController(IExceptionService exceptionService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<object>> GetExceptions([FromQuery] int page = 1, [FromQuery] int pageSize = 25)
    {
        if (page < 1) page = 1;
        if (pageSize < 1 || pageSize > 100) pageSize = 25;

        var (items, totalCount) = await exceptionService.GetExceptionQueueAsync(page, pageSize);

        return Ok(new
        {
            Items = items,
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        });
    }

    [HttpPost("{id:guid}/approve")]
    public async Task<ActionResult<ExceptionActionResultDto>> Approve(Guid id)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? User.FindFirst("sub")?.Value;

        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized(new ErrorResponse("User identity could not be determined."));
        }

        var result = await exceptionService.ApproveAsync(id, userId);
        return Ok(result);
    }

    [HttpPost("{id:guid}/override")]
    public async Task<ActionResult<ExceptionActionResultDto>> Override(Guid id, [FromBody] ExceptionDecisionRequest request)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? User.FindFirst("sub")?.Value;

        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized(new ErrorResponse("User identity could not be determined."));
        }

        if (string.IsNullOrWhiteSpace(request.JustificationText))
        {
            return BadRequest(new ErrorResponse("JustificationText is required for an override."));
        }

        var result = await exceptionService.OverrideAsync(id, userId, request.JustificationText);
        return Ok(result);
    }

    [HttpPost("{id:guid}/reject")]
    public async Task<ActionResult<ExceptionActionResultDto>> Reject(Guid id)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? User.FindFirst("sub")?.Value;

        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized(new ErrorResponse("User identity could not be determined."));
        }

        var result = await exceptionService.RejectAsync(id, userId);
        return Ok(result);
    }
}
