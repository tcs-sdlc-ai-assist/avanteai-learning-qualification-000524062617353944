using Backend.Data;
using Backend.Dtos;
using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Backend.Services;

public class ProgramService : IProgramService
{
    private readonly AppDbContext _context;
    private readonly IAuditLogService _auditLogService;
    private readonly ILogger<ProgramService> _logger;

    public ProgramService(
        AppDbContext context,
        IAuditLogService auditLogService,
        ILogger<ProgramService> logger)
    {
        _context = context;
        _auditLogService = auditLogService;
        _logger = logger;
    }

    public async Task<List<ProgramDto>> GetAllAsync()
    {
        var programs = await _context.Programs
            .AsNoTracking()
            .Include(p => p.Policies)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();

        return programs.Select(MapToDto).ToList();
    }

    public async Task<ProgramDto?> GetByIdAsync(Guid id)
    {
        var program = await _context.Programs
            .AsNoTracking()
            .Include(p => p.Policies)
            .FirstOrDefaultAsync(p => p.Id == id);

        return program == null ? null : MapToDto(program);
    }

    public async Task<ProgramDto> CreateAsync(CreateProgramRequest req)
    {
        var program = new ComplianceProgram
        {
            Id = Guid.NewGuid(),
            Name = req.Name,
            TargetAudience = req.TargetAudience,
            DueDate = req.DueDate,
            Status = ProgramStatus.Active,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Programs.Add(program);
        await _context.SaveChangesAsync();

        await _auditLogService.LogActionAsync(
            "system", "ProgramCreated", "ComplianceProgram", program.Id.ToString(),
            new { program.Name });

        _logger.LogInformation("Created compliance program {Id}: {Name}", program.Id, program.Name);

        return MapToDto(program);
    }

    public async Task<ProgramDto?> UpdateAsync(Guid id, UpdateProgramRequest req)
    {
        var program = await _context.Programs
            .Include(p => p.Policies)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (program == null)
        {
            _logger.LogWarning("Program {Id} not found for update", id);
            return null;
        }

        program.Name = req.Name;
        program.TargetAudience = req.TargetAudience;
        program.DueDate = req.DueDate;
        program.UpdatedAt = DateTime.UtcNow;

        if (!string.IsNullOrWhiteSpace(req.Status) && Enum.TryParse<ProgramStatus>(req.Status, true, out var status))
        {
            program.Status = status;
        }

        await _context.SaveChangesAsync();

        await _auditLogService.LogActionAsync(
            "system", "ProgramUpdated", "ComplianceProgram", program.Id.ToString(),
            new { program.Name, program.Status });

        _logger.LogInformation("Updated compliance program {Id}: {Name}", program.Id, program.Name);

        return MapToDto(program);
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var program = await _context.Programs.FindAsync(id);
        if (program == null)
        {
            _logger.LogWarning("Program {Id} not found for deletion", id);
            return false;
        }

        _context.Programs.Remove(program);
        await _context.SaveChangesAsync();

        await _auditLogService.LogActionAsync(
            "system", "ProgramDeleted", "ComplianceProgram", id.ToString(),
            new { program.Name });

        _logger.LogInformation("Deleted compliance program {Id}: {Name}", id, program.Name);

        return true;
    }

    private static ProgramDto MapToDto(ComplianceProgram p)
    {
        return new ProgramDto(
            p.Id,
            p.Name,
            p.TargetAudience,
            p.DueDate,
            p.Status.ToString(),
            p.CreatedAt,
            p.UpdatedAt,
            p.Policies?.Count ?? 0);
    }
}
