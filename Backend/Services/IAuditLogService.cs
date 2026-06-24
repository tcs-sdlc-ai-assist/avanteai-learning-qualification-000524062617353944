using Backend.Dtos;

namespace Backend.Services;

public interface IAuditLogService
{
    Task LogActionAsync(string userId, string action, string entity, string? entityId, object? details = null);
    Task<(List<AuditLogDto> Items, int TotalCount)> GetAuditLogsAsync(AuditLogFilterDto filter);
}
