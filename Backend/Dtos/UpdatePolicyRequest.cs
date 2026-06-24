using System.ComponentModel.DataAnnotations;

namespace Backend.Dtos;

public record UpdatePolicyRequest(
    [Range(0, 100)] int MinScore,
    bool RetakeAllowed,
    string? Exemptions);
