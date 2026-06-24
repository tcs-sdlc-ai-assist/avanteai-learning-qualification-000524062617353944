using Backend.Dtos;
using Microsoft.AspNetCore.Http;

namespace Backend.Services;

public interface IEvidenceService
{
    Task<EvidenceUploadResponse> UploadEvidenceAsync(IFormFile file, string uploadedBy);
    Task<List<EvidenceDto>> GetPreviewAsync(string uploadId);
    Task<ValidationResultDto> ValidateEvidenceAsync(string uploadId, string userId);
}
