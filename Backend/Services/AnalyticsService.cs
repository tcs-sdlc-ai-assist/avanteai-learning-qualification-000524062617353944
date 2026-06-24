using Backend.Data;
using Backend.Dtos;
using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Backend.Services;

public class AnalyticsService : IAnalyticsService
{
    private readonly AppDbContext _context;
    private readonly ILogger<AnalyticsService> _logger;

    public AnalyticsService(AppDbContext context, ILogger<AnalyticsService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<ComplianceStatsDto> GetComplianceStatsAsync()
    {
        var allEvidence = await _context.Evidences
            .AsNoTracking()
            .ToListAsync();

        var totalEvidence = allEvidence.Count;
        var validated = allEvidence.Count(e => e.ValidationStatus == ValidationStatus.Validated);
        var exceptions = allEvidence.Count(e => e.ValidationStatus == ValidationStatus.Exception);
        var pending = allEvidence.Count(e => e.ValidationStatus == ValidationStatus.Pending);

        var complianceRate = totalEvidence > 0
            ? Math.Round((double)validated / totalEvidence * 100, 2)
            : 0.0;

        var byProgram = allEvidence
            .GroupBy(e => e.ProgramId)
            .Select(g =>
            {
                var total = g.Count();
                var programValidated = g.Count(e => e.ValidationStatus == ValidationStatus.Validated);
                var rate = total > 0 ? Math.Round((double)programValidated / total * 100, 2) : 0.0;
                return new ProgramComplianceDto(g.Key, total, programValidated, rate);
            })
            .ToList();

        _logger.LogInformation(
            "Compliance stats: {Total} total, {Validated} validated, {Exceptions} exceptions, {Pending} pending, rate {Rate}%",
            totalEvidence, validated, exceptions, pending, complianceRate);

        return new ComplianceStatsDto(totalEvidence, validated, exceptions, pending, complianceRate, byProgram);
    }

    public async Task<ExceptionPatternsDto> GetExceptionPatternsAsync()
    {
        var allExceptions = await _context.ComplianceExceptions
            .AsNoTracking()
            .Include(e => e.Evidence)
            .ToListAsync();

        var totalExceptions = allExceptions.Count;

        var byStatus = allExceptions
            .GroupBy(e => e.Status.ToString())
            .ToDictionary(g => g.Key, g => g.Count());

        var byProgram = allExceptions
            .GroupBy(e => e.Evidence.ProgramId)
            .ToDictionary(g => g.Key, g => g.Count());

        var trend = allExceptions
            .GroupBy(e => e.CreatedAt.ToString("yyyy-MM"))
            .OrderBy(g => g.Key)
            .Select(g => new ExceptionTrendDto(g.Key, g.Count()))
            .ToList();

        _logger.LogInformation(
            "Exception patterns: {Total} total exceptions across {StatusCount} statuses",
            totalExceptions, byStatus.Count);

        return new ExceptionPatternsDto(totalExceptions, byStatus, byProgram, trend);
    }
}
