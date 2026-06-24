using Backend.Models;

namespace Backend.Services;

public interface IPolicyConfigService
{
    Task<Policy?> GetPolicyAsync(Guid policyId);
    Task<List<Policy>> GetAllPoliciesAsync();
}
