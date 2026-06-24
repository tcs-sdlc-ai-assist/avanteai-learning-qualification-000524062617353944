using System.ComponentModel.DataAnnotations;

namespace Backend.Dtos;

public record UpdateProgramRequest(
    [Required][MaxLength(200)] string Name,
    [Required] string TargetAudience,
    DateTime? DueDate,
    string? Status);
