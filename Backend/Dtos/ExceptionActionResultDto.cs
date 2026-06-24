namespace Backend.Dtos;

public record ExceptionActionResultDto(
    Guid ExceptionId,
    string NewStatus,
    string Message);
