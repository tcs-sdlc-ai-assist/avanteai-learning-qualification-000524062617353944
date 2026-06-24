using Backend.Data;
using Backend.Dtos;
using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Backend.Services;

public class ValidationService : IValidationService
{
    private readonly AppDbContext _context;
    private readonly IPolicyConfigService _policyConfigService;
    private readonly ILogger<ValidationService> _logger;

    public ValidationService(
        AppDbContext context,
        IPolicyConfigService policyConfigService,
        ILogger<ValidationService> logger)
    {
        _context = context;
        _policyConfigService = policyConfigService;
        _logger = logger;
    }

    public async Task<ValidationResultDto> ValidateEvidenceAsync(string uploadId, string userId)
    {
        var evidences = await _context.Evidences
            .Where(e => e.UploadedBy == uploadId && e.ValidationStatus == ValidationStatus.Pending)
            .ToListAsync();

        var policies = await _policyConfigService.GetAllPoliciesAsync();

        var validatedCount = 0;
        var exceptionCount = 0;

        foreach (var evidence in evidences)
        {
            var matchingPolicy = policies.FirstOrDefault(p => p.ProgramId.ToString() == evidence.ProgramId);

            if (matchingPolicy == null)
            {
                evidence.ValidationStatus = ValidationStatus.Exception;
                evidence.ConfidenceScore = ConfidenceLevel.Low;
                evidence.ExceptionFlag = true;

                var exception = new ComplianceException
                {
                    Id = Guid.NewGuid(),
                    EvidenceId = evidence.Id,
                    Reason = "No matching policy found for program",
                    Confidence = ConfidenceLevel.Low.ToString(),
                    Status = ExceptionStatus.Pending,
                    SLADeadline = DateTime.UtcNow.AddDays(3),
                    CreatedAt = DateTime.UtcNow
                };

                _context.ComplianceExceptions.Add(exception);
                exceptionCount++;
                continue;
            }

            var score = evidence.Score ?? 0;

            if (score >= matchingPolicy.MinScore)
            {
                evidence.ValidationStatus = ValidationStatus.Validated;
                evidence.ConfidenceScore = ConfidenceLevel.High;
                evidence.ExceptionFlag = false;
                validatedCount++;
            }
            else if (score >= matchingPolicy.MinScore - 10)
            {
                evidence.ValidationStatus = ValidationStatus.Validated;
                evidence.ConfidenceScore = ConfidenceLevel.Medium;
                evidence.ExceptionFlag = false;
                validatedCount++;
            }
            else
            {
                evidence.ValidationStatus = ValidationStatus.Exception;
                evidence.ConfidenceScore = ConfidenceLevel.Low;
                evidence.ExceptionFlag = true;

                var exception = new ComplianceException
                {
                    Id = Guid.NewGuid(),
                    EvidenceId = evidence.Id,
                    Reason = $"Score {score} below minimum {matchingPolicy.MinScore}",
                    Confidence = ConfidenceLevel.Low.ToString(),
                    Status = ExceptionStatus.Pending,
                    SLADeadline = DateTime.UtcNow.AddDays(3),
                    CreatedAt = DateTime.UtcNow
                };

                _context.ComplianceExceptions.Add(exception);
                exceptionCount++;
            }
        }

        await _context.SaveChangesAsync();

        _logger.LogInformation(
            "Validation complete for uploadId {UploadId}: {Validated} validated, {Exceptions} exceptions out of {Total}",
            uploadId, validatedCount, exceptionCount, evidences.Count);

        var results = evidences.Select(e => new EvidenceDto(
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
            e.ExceptionFlag)).ToList();

        return new ValidationResultDto(
            evidences.Count,
            validatedCount,
            exceptionCount,
            results);
    }
}
