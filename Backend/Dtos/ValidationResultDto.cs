namespace Backend.Dtos;

public record ValidationResultDto(
    int TotalProcessed,
    int Validated,
    int Exceptions,
    List<EvidenceDto> Results);
