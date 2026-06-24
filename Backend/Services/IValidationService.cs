using Backend.Dtos;

namespace Backend.Services;

public interface IValidationService
{
    Task<ValidationResultDto> ValidateEvidenceAsync(string uploadId, string userId);
}
