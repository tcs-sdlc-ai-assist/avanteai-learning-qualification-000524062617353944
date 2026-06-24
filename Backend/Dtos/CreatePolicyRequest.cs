using System.ComponentModel.DataAnnotations;

namespace Backend.Dtos;

public record CreatePolicyRequest(
    [Required] Guid ProgramId,
    [Range(0, 100)] int MinScore,
    bool RetakeAllowed,
    string? Exemptions);
