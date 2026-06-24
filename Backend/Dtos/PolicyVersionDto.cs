namespace Backend.Dtos;

public record PolicyVersionDto(
    Guid Id,
    Guid PolicyId,
    int VersionNumber,
    string ChangedBy,
    DateTime ChangedAt,
    string Changeset);
