using System.ComponentModel.DataAnnotations;

namespace Backend.Dtos;

public record LoginRequest(
    [Required][EmailAddress] string Email,
    [Required] string Password);
