namespace Backend.Dtos;

public record EvidenceDto(
    Guid Id,
    string EmployeeId,
    string ProgramId,
    string Course,
    int? Score,
    DateTime CompletionDate,
    string UploadedBy,
    DateTime UploadedAt,
    string ValidationStatus,
    string ConfidenceScore,
    bool ExceptionFlag);
