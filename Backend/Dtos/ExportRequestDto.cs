using System.ComponentModel.DataAnnotations;

namespace Backend.Dtos;

public record ExportRequestDto(
    DateTime? StartDate,
    DateTime? EndDate,
    string? ProgramId,
    string? Status,
    [Required] string Format);
