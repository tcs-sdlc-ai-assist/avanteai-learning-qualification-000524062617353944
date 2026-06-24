using System.ComponentModel.DataAnnotations;

namespace Backend.Dtos;

public record CreateProgramRequest(
    [Required][MaxLength(200)] string Name,
    [Required] string TargetAudience,
    DateTime? DueDate);
