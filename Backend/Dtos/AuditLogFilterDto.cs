namespace Backend.Dtos;

public record AuditLogFilterDto(
    string? UserId,
    string? Action,
    string? Entity,
    DateTime? StartDate,
    DateTime? EndDate,
    int Page = 1,
    int PageSize = 25);
