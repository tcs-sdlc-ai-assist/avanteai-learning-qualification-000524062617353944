using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Backend.Dtos;
using Backend.Services;

namespace Backend.Controllers;

[ApiController]
[Route("api/v1/evidence")]
[Authorize]
public class EvidenceController(IEvidenceService evidenceService) : ControllerBase
{
    [HttpPost("upload")]
    public async Task<ActionResult<EvidenceUploadResponse>> Upload(IFormFile file)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? User.FindFirst("sub")?.Value;

        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized(new ErrorResponse("User identity could not be determined."));
        }

        if (file is null || file.Length == 0)
        {
            return BadRequest(new ErrorResponse("A valid file is required."));
        }

        var result = await evidenceService.UploadEvidenceAsync(file, userId);
        return Ok(result);
    }

    [HttpGet("preview/{uploadId}")]
    public async Task<ActionResult<List<EvidenceDto>>> Preview(string uploadId)
    {
        var preview = await evidenceService.GetPreviewAsync(uploadId);

        if (preview is null || preview.Count == 0)
        {
            return NotFound(new ErrorResponse("No preview data found for the specified upload."));
        }

        return Ok(preview);
    }

    [HttpPost("validate/{uploadId}")]
    public async Task<ActionResult<ValidationResultDto>> Validate(string uploadId)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? User.FindFirst("sub")?.Value;

        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized(new ErrorResponse("User identity could not be determined."));
        }

        var result = await evidenceService.ValidateEvidenceAsync(uploadId, userId);
        return Ok(result);
    }
}
