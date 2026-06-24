namespace Backend.Dtos;

public record AlertDto(
    Guid Id,
    string UserId,
    string Message,
    bool IsRead,
    DateTime CreatedAt);
