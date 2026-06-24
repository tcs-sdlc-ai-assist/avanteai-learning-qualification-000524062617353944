using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Backend.Dtos;
using Backend.Services;

namespace Backend.Controllers;

[ApiController]
[Route("api/v1/analytics")]
[Authorize]
public class AnalyticsController(IAnalyticsService analyticsService) : ControllerBase
{
    [HttpGet("compliance")]
    public async Task<ActionResult<ComplianceStatsDto>> GetComplianceStats()
    {
        var stats = await analyticsService.GetComplianceStatsAsync();
        return Ok(stats);
    }

    [HttpGet("exceptions")]
    public async Task<ActionResult<ExceptionPatternsDto>> GetExceptionPatterns()
    {
        var patterns = await analyticsService.GetExceptionPatternsAsync();
        return Ok(patterns);
    }
}
