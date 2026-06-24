using Backend.Data;
using Backend.Dtos;
using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Backend.Services;

public class ExceptionService : IExceptionService
{
    private readonly AppDbContext _context;
    private readonly IAuditLogService _auditLogService;
    private readonly ILogger<ExceptionService> _logger;

    public ExceptionService(
        AppDbContext context,
        IAuditLogService auditLogService,
        ILogger<ExceptionService> logger)
    {
        _context = context;
        _auditLogService = auditLogService;
        _logger = logger;
    }

    public async Task<(List<ExceptionDto> Items, int TotalCount)> GetExceptionQueueAsync(int page, int pageSize)
    {
        var query = _context.ComplianceExceptions
            .AsNoTracking()
            .Include(e => e.Evidence)
            .Where(e => e.Status == ExceptionStatus.Pending)
            .OrderBy(e => e.SLADeadline);

        var totalCount = await query.CountAsync();

        var items = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(e => new ExceptionDto(
                e.Id,
                e.EvidenceId,
                e.Evidence.EmployeeId,
                e.Evidence.Course,
                e.Reason,
                e.Confidence,
                e.Status.ToString(),
                e.JustificationText,
                e.ReviewedBy,
                e.ReviewedAt,
                e.SLADeadline,
                e.CreatedAt))
            .ToListAsync();

        _logger.LogInformation(
            "Retrieved exception queue: {Count} items (page {Page}, total {Total})",
            items.Count, page, totalCount);

        return (items, totalCount);
    }

    public async Task<ExceptionActionResultDto> ApproveAsync(Guid id, string userId)
    {
        var exception = await _context.ComplianceExceptions.FindAsync(id);
        if (exception == null)
        {
            _logger.LogWarning("Exception {Id} not found for approval", id);
            return new ExceptionActionResultDto(id, "NotFound", "Exception not found");
        }

        exception.Status = ExceptionStatus.Approved;
        exception.ReviewedBy = userId;
        exception.ReviewedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        await _auditLogService.LogActionAsync(
            userId, "ExceptionApproved", "ComplianceException", id.ToString(),
            new { PreviousStatus = ExceptionStatus.Pending.ToString() });

        _logger.LogInformation("Exception {Id} approved by {UserId}", id, userId);

        return new ExceptionActionResultDto(id, ExceptionStatus.Approved.ToString(), "Exception approved successfully");
    }

    public async Task<ExceptionActionResultDto> OverrideAsync(Guid id, string userId, string justification)
    {
        var exception = await _context.ComplianceExceptions.FindAsync(id);
        if (exception == null)
        {
            _logger.LogWarning("Exception {Id} not found for override", id);
            return new ExceptionActionResultDto(id, "NotFound", "Exception not found");
        }

        exception.Status = ExceptionStatus.Overridden;
        exception.ReviewedBy = userId;
        exception.ReviewedAt = DateTime.UtcNow;
        exception.JustificationText = justification;

        await _context.SaveChangesAsync();

        await _auditLogService.LogActionAsync(
            userId, "ExceptionOverridden", "ComplianceException", id.ToString(),
            new { Justification = justification });

        _logger.LogInformation("Exception {Id} overridden by {UserId}", id, userId);

        return new ExceptionActionResultDto(id, ExceptionStatus.Overridden.ToString(), "Exception overridden successfully");
    }

    public async Task<ExceptionActionResultDto> RejectAsync(Guid id, string userId)
    {
        var exception = await _context.ComplianceExceptions.FindAsync(id);
        if (exception == null)
        {
            _logger.LogWarning("Exception {Id} not found for rejection", id);
            return new ExceptionActionResultDto(id, "NotFound", "Exception not found");
        }

        exception.Status = ExceptionStatus.Rejected;
        exception.ReviewedBy = userId;
        exception.ReviewedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        await _auditLogService.LogActionAsync(
            userId, "ExceptionRejected", "ComplianceException", id.ToString(),
            new { PreviousStatus = ExceptionStatus.Pending.ToString() });

        _logger.LogInformation("Exception {Id} rejected by {UserId}", id, userId);

        return new ExceptionActionResultDto(id, ExceptionStatus.Rejected.ToString(), "Exception rejected successfully");
    }
}
