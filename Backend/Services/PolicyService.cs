using System.Text.Json;
using Backend.Data;
using Backend.Dtos;
using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Backend.Services;

public class PolicyService : IPolicyService
{
    private readonly AppDbContext _context;
    private readonly IAuditLogService _auditLogService;
    private readonly ILogger<PolicyService> _logger;

    public PolicyService(
        AppDbContext context,
        IAuditLogService auditLogService,
        ILogger<PolicyService> logger)
    {
        _context = context;
        _auditLogService = auditLogService;
        _logger = logger;
    }

    public async Task<List<PolicyDto>> GetByProgramAsync(Guid programId)
    {
        var policies = await _context.Policies
            .AsNoTracking()
            .Where(p => p.ProgramId == programId)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();

        return policies.Select(MapToDto).ToList();
    }

    public async Task<PolicyDto> CreateAsync(CreatePolicyRequest req)
    {
        var policy = new Policy
        {
            Id = Guid.NewGuid(),
            ProgramId = req.ProgramId,
            MinScore = req.MinScore,
            RetakeAllowed = req.RetakeAllowed,
            Exemptions = req.Exemptions ?? string.Empty,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Policies.Add(policy);
        await _context.SaveChangesAsync();

        await _auditLogService.LogActionAsync(
            "system", "PolicyCreated", "Policy", policy.Id.ToString(),
            new { policy.ProgramId, policy.MinScore });

        _logger.LogInformation("Created policy {Id} for program {ProgramId}", policy.Id, policy.ProgramId);

        return MapToDto(policy);
    }

    public async Task<PolicyDto?> UpdateAsync(Guid id, UpdatePolicyRequest req)
    {
        var policy = await _context.Policies.FindAsync(id);
        if (policy == null)
        {
            _logger.LogWarning("Policy {Id} not found for update", id);
            return null;
        }

        var changeset = new Dictionary<string, object?>();

        if (policy.MinScore != req.MinScore)
        {
            changeset["MinScore"] = new { Old = policy.MinScore, New = req.MinScore };
        }

        if (policy.RetakeAllowed != req.RetakeAllowed)
        {
            changeset["RetakeAllowed"] = new { Old = policy.RetakeAllowed, New = req.RetakeAllowed };
        }

        if (policy.Exemptions != (req.Exemptions ?? string.Empty))
        {
            changeset["Exemptions"] = new { Old = policy.Exemptions, New = req.Exemptions ?? string.Empty };
        }

        policy.MinScore = req.MinScore;
        policy.RetakeAllowed = req.RetakeAllowed;
        policy.Exemptions = req.Exemptions ?? string.Empty;
        policy.UpdatedAt = DateTime.UtcNow;

        if (changeset.Count > 0)
        {
            var maxVersion = await _context.PolicyVersions
                .Where(v => v.PolicyId == id)
                .MaxAsync(v => (int?)v.VersionNumber) ?? 0;

            var version = new PolicyVersion
            {
                Id = Guid.NewGuid(),
                PolicyId = id,
                VersionNumber = maxVersion + 1,
                ChangedBy = "system",
                ChangedAt = DateTime.UtcNow,
                Changeset = JsonSerializer.Serialize(changeset)
            };

            _context.PolicyVersions.Add(version);
            policy.CurrentVersionId = version.Id;
        }

        await _context.SaveChangesAsync();

        await _auditLogService.LogActionAsync(
            "system", "PolicyUpdated", "Policy", policy.Id.ToString(),
            new { policy.MinScore, ChangesCount = changeset.Count });

        _logger.LogInformation("Updated policy {Id}", policy.Id);

        return MapToDto(policy);
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var policy = await _context.Policies.FindAsync(id);
        if (policy == null)
        {
            _logger.LogWarning("Policy {Id} not found for deletion", id);
            return false;
        }

        _context.Policies.Remove(policy);
        await _context.SaveChangesAsync();

        await _auditLogService.LogActionAsync(
            "system", "PolicyDeleted", "Policy", id.ToString(),
            new { policy.ProgramId });

        _logger.LogInformation("Deleted policy {Id}", id);

        return true;
    }

    public async Task<List<PolicyVersionDto>> GetVersionsAsync(Guid policyId)
    {
        var versions = await _context.PolicyVersions
            .AsNoTracking()
            .Where(v => v.PolicyId == policyId)
            .OrderByDescending(v => v.VersionNumber)
            .ToListAsync();

        return versions.Select(v => new PolicyVersionDto(
            v.Id,
            v.PolicyId,
            v.VersionNumber,
            v.ChangedBy,
            v.ChangedAt,
            v.Changeset)).ToList();
    }

    private static PolicyDto MapToDto(Policy p)
    {
        return new PolicyDto(
            p.Id,
            p.ProgramId,
            p.MinScore,
            p.RetakeAllowed,
            p.Exemptions,
            p.CurrentVersionId,
            p.CreatedAt,
            p.UpdatedAt);
    }
}
