using Backend.Dtos;

namespace Backend.Services;

public interface IAlertService
{
    Task<List<AlertDto>> GetUnreadAlertsAsync(string userId);
    Task MarkAlertReadAsync(Guid alertId, string userId);
    Task CreateAlertAsync(string userId, string message);
}
