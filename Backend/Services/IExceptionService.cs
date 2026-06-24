using Backend.Dtos;

namespace Backend.Services;

public interface IExceptionService
{
    Task<(List<ExceptionDto> Items, int TotalCount)> GetExceptionQueueAsync(int page, int pageSize);
    Task<ExceptionActionResultDto> ApproveAsync(Guid id, string userId);
    Task<ExceptionActionResultDto> OverrideAsync(Guid id, string userId, string justification);
    Task<ExceptionActionResultDto> RejectAsync(Guid id, string userId);
}
