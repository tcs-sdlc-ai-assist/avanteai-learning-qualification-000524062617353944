using System.ComponentModel.DataAnnotations;

namespace Backend.Dtos;

public record ExceptionDecisionRequest(
    [Required] string Decision,
    string? JustificationText);
