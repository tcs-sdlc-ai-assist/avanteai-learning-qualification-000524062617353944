using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Backend.Dtos;
using Backend.Services;

namespace Backend.Controllers;

[ApiController]
[Route("api/v1/export")]
[Authorize(Roles = "SharedServices,Admin")]
public class ExportController(IExportService exportService) : ControllerBase
{
    [HttpPost]
    public async Task<ActionResult> ExportData([FromBody] ExportRequestDto request)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                     ?? User.FindFirst("sub")?.Value;

        if (string.IsNullOrEmpty(userId))
            return Unauthorized();

        var bytes = await exportService.ExportDataAsync(request, userId);

        var format = request.Format?.ToLowerInvariant() ?? "csv";
        var contentType = format == "json" ? "application/json" : "text/csv";
        var filename = $"avante-export-{DateTime.UtcNow:yyyyMMdd}.{format}";

        return File(bytes, contentType, filename);
    }
}
