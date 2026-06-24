using Backend.Data;
using Backend.Dtos;
using Backend.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Backend.Services;

public class EvidenceService : IEvidenceService
{
    private readonly AppDbContext _context;
    private readonly IAuditLogService _auditLogService;
    private readonly IValidationService _validationService;
    private readonly ILogger<EvidenceService> _logger;

    public EvidenceService(
        AppDbContext context,
        IAuditLogService auditLogService,
        IValidationService validationService,
        ILogger<EvidenceService> logger)
    {
        _context = context;
        _auditLogService = auditLogService;
        _validationService = validationService;
        _logger = logger;
    }

    public async Task<EvidenceUploadResponse> UploadEvidenceAsync(IFormFile file, string uploadedBy)
    {
        var uploadId = Guid.NewGuid().ToString();
        var evidences = new List<Evidence>();
        var seen = new HashSet<string>();

        using var reader = new StreamReader(file.OpenReadStream());
        var headerLine = await reader.ReadLineAsync();

        while (!reader.EndOfStream)
        {
            var line = await reader.ReadLineAsync();
            if (string.IsNullOrWhiteSpace(line))
                continue;

            var parts = line.Split(',');
            if (parts.Length < 5)
                continue;

            var employeeId = parts[0].Trim();
            var programId = parts[1].Trim();
            var course = parts[2].Trim();
            var scoreText = parts[3].Trim();
            var completionDateText = parts[4].Trim();

            int? score = int.TryParse(scoreText, out var parsedScore) ? parsedScore : null;
            var completionDate = DateTime.TryParse(completionDateText, out var parsedDate)
                ? DateTime.SpecifyKind(parsedDate, DateTimeKind.Utc)
                : DateTime.UtcNow;

            var dedupeKey = $"{employeeId}|{course}|{completionDate:yyyy-MM-dd}";
            if (!seen.Add(dedupeKey))
            {
                _logger.LogInformation("Skipping duplicate evidence: {DedupeKey}", dedupeKey);
                continue;
            }

            var existing = await _context.Evidences
                .AnyAsync(e => e.EmployeeId == employeeId
                    && e.Course == course
                    && e.CompletionDate.Date == completionDate.Date);

            if (existing)
            {
                _logger.LogInformation("Skipping already-existing evidence: {DedupeKey}", dedupeKey);
                continue;
            }

            var evidence = new Evidence
            {
                Id = Guid.NewGuid(),
                EmployeeId = employeeId,
                ProgramId = programId,
                Course = course,
                Score = score,
                CompletionDate = completionDate,
                UploadedBy = uploadId,
                UploadedAt = DateTime.UtcNow,
                ValidationStatus = ValidationStatus.Pending,
                ConfidenceScore = ConfidenceLevel.None,
                ExceptionFlag = false
            };

            evidences.Add(evidence);
        }

        if (evidences.Count > 0)
        {
            _context.Evidences.AddRange(evidences);
            await _context.SaveChangesAsync();
        }

        _logger.LogInformation("Uploaded {Count} evidence records with uploadId {UploadId}", evidences.Count, uploadId);

        await _auditLogService.LogActionAsync(
            uploadedBy, "EvidenceUpload", "Evidence", uploadId,
            new { RecordCount = evidences.Count });

        var preview = evidences.Take(10).Select(MapToDto).ToList();

        return new EvidenceUploadResponse(uploadId, evidences.Count, preview);
    }

    public async Task<List<EvidenceDto>> GetPreviewAsync(string uploadId)
    {
        var evidences = await _context.Evidences
            .AsNoTracking()
            .Where(e => e.UploadedBy == uploadId)
            .OrderBy(e => e.UploadedAt)
            .Take(50)
            .ToListAsync();

        return evidences.Select(MapToDto).ToList();
    }

    public async Task<ValidationResultDto> ValidateEvidenceAsync(string uploadId, string userId)
    {
        return await _validationService.ValidateEvidenceAsync(uploadId, userId);
    }

    private static EvidenceDto MapToDto(Evidence e)
    {
        return new EvidenceDto(
            e.Id,
            e.EmployeeId,
            e.ProgramId,
            e.Course,
            e.Score,
            e.CompletionDate,
            e.UploadedBy,
            e.UploadedAt,
            e.ValidationStatus.ToString(),
            e.ConfidenceScore.ToString(),
            e.ExceptionFlag);
    }
}
