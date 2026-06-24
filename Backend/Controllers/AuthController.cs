using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Backend.Data;
using Backend.Dtos;
using Backend.Models;
using Backend.Services;

namespace Backend.Controllers;

[ApiController]
[Route("api/v1/auth")]
public class AuthController(AppDbContext context, ITokenService tokenService, IAuditLogService auditLogService) : ControllerBase
{
    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest request)
    {
        var user = await context.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Email == request.Email);

        if (user is null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            return Unauthorized(new ErrorResponse("Invalid email or password."));
        }

        var token = tokenService.GenerateToken(user);
        var expiresAt = DateTime.UtcNow.AddMinutes(60);

        await auditLogService.LogActionAsync(user.Id.ToString(), "Login", "User", user.Id.ToString());

        return Ok(new LoginResponse(token, user.Email, user.Role, expiresAt));
    }

    [HttpPost("register")]
    [AllowAnonymous]
    public async Task<ActionResult> Register([FromBody] RegisterRequest request)
    {
        var existingUser = await context.Users
            .AsNoTracking()
            .AnyAsync(u => u.Email == request.Email);

        if (existingUser)
        {
            return BadRequest(new ErrorResponse("A user with this email already exists."));
        }

        var user = new User
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Email = request.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            Role = request.Role,
            CreatedAt = DateTime.UtcNow
        };

        context.Users.Add(user);
        await context.SaveChangesAsync();

        await auditLogService.LogActionAsync(user.Id.ToString(), "Register", "User", user.Id.ToString());

        return CreatedAtAction(nameof(Register), new { id = user.Id }, new { user.Id, user.Name, user.Email, user.Role });
    }
}

public record RegisterRequest(string Name, string Email, string Password, string Role);
