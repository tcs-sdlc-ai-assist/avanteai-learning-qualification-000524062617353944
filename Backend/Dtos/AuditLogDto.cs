namespace Backend.Dtos;

public record AuditLogDto(
    Guid Id,
    string UserId,
    string Action,
    string Entity,
    string EntityId,
    DateTime Timestamp,
    string? Details);
