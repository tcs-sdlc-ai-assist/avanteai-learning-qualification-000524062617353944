using Backend.Data;
using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Backend.Services;

public class PolicyConfigService : IPolicyConfigService
{
    private readonly AppDbContext _context;
    private readonly ILogger<PolicyConfigService> _logger;

    public PolicyConfigService(AppDbContext context, ILogger<PolicyConfigService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<Policy?> GetPolicyAsync(Guid policyId)
    {
        var policy = await _context.Policies
            .AsNoTracking()
            .Include(p => p.Program)
            .FirstOrDefaultAsync(p => p.Id == policyId);

        if (policy == null)
        {
            _logger.LogWarning("Policy {PolicyId} not found", policyId);
        }

        return policy;
    }

    public async Task<List<Policy>> GetAllPoliciesAsync()
    {
        var policies = await _context.Policies
            .AsNoTracking()
            .Include(p => p.Program)
            .ToListAsync();

        _logger.LogInformation("Retrieved {Count} policies", policies.Count);

        return policies;
    }
}
