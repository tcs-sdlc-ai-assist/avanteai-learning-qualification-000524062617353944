namespace Backend.Dtos;

public record ExceptionDto(
    Guid Id,
    Guid EvidenceId,
    string EmployeeId,
    string Course,
    string Reason,
    string Confidence,
    string Status,
    string? JustificationText,
    string? ReviewedBy,
    DateTime? ReviewedAt,
    DateTime SLADeadline,
    DateTime CreatedAt);
