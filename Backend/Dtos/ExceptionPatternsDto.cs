namespace Backend.Dtos;

public record ExceptionPatternsDto(
    int TotalExceptions,
    Dictionary<string, int> ByStatus,
    Dictionary<string, int> ByProgram,
    List<ExceptionTrendDto> Trend);

public record ExceptionTrendDto(
    string Period,
    int Count);
