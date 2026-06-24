using Backend.Dtos;

namespace Backend.Services;

public interface IAnalyticsService
{
    Task<ComplianceStatsDto> GetComplianceStatsAsync();
    Task<ExceptionPatternsDto> GetExceptionPatternsAsync();
}
