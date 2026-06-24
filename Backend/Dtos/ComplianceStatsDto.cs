namespace Backend.Dtos;

public record ComplianceStatsDto(
    int TotalEvidence,
    int Validated,
    int Exceptions,
    int Pending,
    double ComplianceRate,
    List<ProgramComplianceDto> ByProgram);

public record ProgramComplianceDto(
    string ProgramId,
    int Total,
    int Validated,
    double Rate);
