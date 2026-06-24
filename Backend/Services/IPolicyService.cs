using Backend.Dtos;

namespace Backend.Services;

public interface IPolicyService
{
    Task<List<PolicyDto>> GetByProgramAsync(Guid programId);
    Task<PolicyDto> CreateAsync(CreatePolicyRequest req);
    Task<PolicyDto?> UpdateAsync(Guid id, UpdatePolicyRequest req);
    Task<bool> DeleteAsync(Guid id);
    Task<List<PolicyVersionDto>> GetVersionsAsync(Guid policyId);
}
