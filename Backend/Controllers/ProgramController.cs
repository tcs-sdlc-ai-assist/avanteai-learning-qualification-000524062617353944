using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Backend.Dtos;
using Backend.Services;

namespace Backend.Controllers;

[ApiController]
[Route("api/v1/programs")]
[Authorize(Roles = "LearningManager,Admin")]
public class ProgramController(IProgramService programService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<ProgramDto>>> GetAll()
    {
        var programs = await programService.GetAllAsync();
        return Ok(programs);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ProgramDto>> GetById(Guid id)
    {
        var program = await programService.GetByIdAsync(id);
        if (program is null)
            return NotFound();

        return Ok(program);
    }

    [HttpPost]
    public async Task<ActionResult<ProgramDto>> Create([FromBody] CreateProgramRequest request)
    {
        var created = await programService.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ProgramDto>> Update(Guid id, [FromBody] UpdateProgramRequest request)
    {
        var updated = await programService.UpdateAsync(id, request);
        if (updated is null)
            return NotFound();

        return Ok(updated);
    }

    [HttpDelete("{id:guid}")]
    public async Task<ActionResult> Delete(Guid id)
    {
        var deleted = await programService.DeleteAsync(id);
        if (!deleted)
            return NotFound();

        return NoContent();
    }
}
