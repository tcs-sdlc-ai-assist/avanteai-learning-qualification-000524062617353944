namespace Backend.Dtos;

public record ErrorResponse(
    string Message,
    string? Details = null);
