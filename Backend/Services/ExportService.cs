using System.Text;
using System.Text.Json;
using Backend.Data;
using Backend.Dtos;
using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Backend.Services;

public class ExportService : IExportService
{
    private readonly AppDbContext _context;
    private readonly IAuditLogService _auditLogService;
    private readonly ILogger<ExportService> _logger;

    public ExportService(
        AppDbContext context,
        IAuditLogService auditLogService,
        ILogger<ExportService> logger)
    {
        _context = context;
        _auditLogService = auditLogService;
        _logger = logger;
    }

    public async Task<byte[]> ExportDataAsync(ExportRequestDto request, string userId)
    {
        var query = _context.Evidences.AsNoTracking().AsQueryable();

        if (request.StartDate.HasValue)
        {
            query = query.Where(e => e.CompletionDate >= request.StartDate.Value);
        }

        if (request.EndDate.HasValue)
        {
            query = query.Where(e => e.CompletionDate <= request.EndDate.Value);
        }

        if (!string.IsNullOrWhiteSpace(request.ProgramId))
        {
            query = query.Where(e => e.ProgramId == request.ProgramId);
        }

        if (!string.IsNullOrWhiteSpace(request.Status))
        {
            if (Enum.TryParse<ValidationStatus>(request.Status, true, out var status))
            {
                query = query.Where(e => e.ValidationStatus == status);
            }
        }

        var evidences = await query.OrderBy(e => e.UploadedAt).ToListAsync();

        byte[] result;

        if (string.Equals(request.Format, "json", StringComparison.OrdinalIgnoreCase))
        {
            var dtos = evidences.Select(e => new EvidenceDto(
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

            var json = JsonSerializer.Serialize(dtos, new JsonSerializerOptions
            {
                WriteIndented = true,
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            });

            result = Encoding.UTF8.GetBytes(json);
        }
        else
        {
            var sb = new StringBuilder();
            sb.AppendLine("Id,EmployeeId,ProgramId,Course,Score,CompletionDate,UploadedBy,UploadedAt,ValidationStatus,ConfidenceScore,ExceptionFlag");

            foreach (var e in evidences)
            {
                sb.AppendLine(string.Join(",",
                    e.Id,
                    e.EmployeeId,
                    e.ProgramId,
                    e.Course,
                    e.Score?.ToString() ?? "",
                    e.CompletionDate.ToString("yyyy-MM-dd"),
                    e.UploadedBy,
                    e.UploadedAt.ToString("yyyy-MM-ddTHH:mm:ssZ"),
                    e.ValidationStatus.ToString(),
                    e.ConfidenceScore.ToString(),
                    e.ExceptionFlag));
            }

            result = Encoding.UTF8.GetBytes(sb.ToString());
        }

        await _auditLogService.LogActionAsync(
            userId, "DataExport", "Evidence", null,
            new { Format = request.Format, RecordCount = evidences.Count, Filters = request });

        _logger.LogInformation(
            "Exported {Count} evidence records as {Format} for user {UserId}",
            evidences.Count, request.Format, userId);

        return result;
    }
}
