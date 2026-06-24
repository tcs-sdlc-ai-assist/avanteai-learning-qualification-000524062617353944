namespace Backend.Dtos;

public record ProgramDto(
    Guid Id,
    string Name,
    string TargetAudience,
    DateTime? DueDate,
    string Status,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    int PolicyCount);
