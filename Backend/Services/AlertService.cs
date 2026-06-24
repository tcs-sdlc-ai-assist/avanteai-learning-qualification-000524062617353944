using Backend.Data;
using Backend.Dtos;
using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Backend.Services;

public class AlertService : IAlertService
{
    private readonly AppDbContext _context;
    private readonly ILogger<AlertService> _logger;

    public AlertService(AppDbContext context, ILogger<AlertService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<List<AlertDto>> GetUnreadAlertsAsync(string userId)
    {
        var alerts = await _context.Alerts
            .AsNoTracking()
            .Where(a => a.UserId == userId && !a.IsRead)
            .OrderByDescending(a => a.CreatedAt)
            .Select(a => new AlertDto(
                a.Id,
                a.UserId,
                a.Message,
                a.IsRead,
                a.CreatedAt))
            .ToListAsync();

        _logger.LogInformation(
            "Retrieved {Count} unread alerts for user {UserId}",
            alerts.Count, userId);

        return alerts;
    }

    public async Task MarkAlertReadAsync(Guid alertId, string userId)
    {
        var alert = await _context.Alerts
            .FirstOrDefaultAsync(a => a.Id == alertId && a.UserId == userId);

        if (alert == null)
        {
            _logger.LogWarning(
                "Alert {AlertId} not found for user {UserId}", alertId, userId);
            throw new KeyNotFoundException($"Alert {alertId} not found for user {userId}.");
        }

        alert.IsRead = true;
        await _context.SaveChangesAsync();

        _logger.LogInformation(
            "Alert {AlertId} marked as read for user {UserId}", alertId, userId);
    }

    public async Task CreateAlertAsync(string userId, string message)
    {
        var alert = new Alert
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Message = message,
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        };

        _context.Alerts.Add(alert);
        await _context.SaveChangesAsync();

        _logger.LogInformation(
            "Created alert for user {UserId}: {Message}", userId, message);
    }
}
