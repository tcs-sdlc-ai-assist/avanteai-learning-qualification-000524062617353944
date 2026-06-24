namespace Backend.Dtos;

public record PolicyDto(
    Guid Id,
    Guid ProgramId,
    int MinScore,
    bool RetakeAllowed,
    string? Exemptions,
    Guid? CurrentVersionId,
    DateTime CreatedAt,
    DateTime UpdatedAt);
