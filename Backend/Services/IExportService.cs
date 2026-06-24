using Backend.Dtos;

namespace Backend.Services;

public interface IExportService
{
    Task<byte[]> ExportDataAsync(ExportRequestDto request, string userId);
}
