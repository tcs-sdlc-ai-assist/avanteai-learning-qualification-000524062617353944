using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Backend.Dtos;
using Backend.Services;

namespace Backend.Controllers;

[ApiController]
[Route("api/v1/auditlogs")]
[Authorize(Roles = "Auditor,Admin")]
public class AuditLogController(IAuditLogService auditLogService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<object>> GetAuditLogs([FromQuery] AuditLogFilterDto filter)
    {
        var (items, totalCount) = await auditLogService.GetAuditLogsAsync(filter);

        Response.Headers.Append("X-Total-Count", totalCount.ToString());

        return Ok(new
        {
            Items = items,
            TotalCount = totalCount,
            Page = filter.Page,
            PageSize = filter.PageSize
        });
    }
}
