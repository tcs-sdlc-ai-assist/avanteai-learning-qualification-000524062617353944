using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Backend.Dtos;
using Backend.Services;

namespace Backend.Controllers;

[ApiController]
[Route("api/v1/policies")]
[Authorize(Roles = "LearningManager,Admin")]
public class PolicyController(IPolicyService policyService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<PolicyDto>>> GetByProgram([FromQuery] Guid? programId)
    {
        var policies = await policyService.GetByProgramAsync(programId ?? Guid.Empty);
        return Ok(policies);
    }

    [HttpPost]
    public async Task<ActionResult<PolicyDto>> Create([FromBody] CreatePolicyRequest request)
    {
        var created = await policyService.CreateAsync(request);
        return CreatedAtAction(nameof(GetVersions), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<PolicyDto>> Update(Guid id, [FromBody] UpdatePolicyRequest request)
    {
        var updated = await policyService.UpdateAsync(id, request);
        if (updated is null)
            return NotFound();

        return Ok(updated);
    }

    [HttpDelete("{id:guid}")]
    public async Task<ActionResult> Delete(Guid id)
    {
        var deleted = await policyService.DeleteAsync(id);
        if (!deleted)
            return NotFound();

        return NoContent();
    }

    [HttpGet("{id:guid}/versions")]
    public async Task<ActionResult<List<PolicyVersionDto>>> GetVersions(Guid id)
    {
        var versions = await policyService.GetVersionsAsync(id);
        return Ok(versions);
    }
}
