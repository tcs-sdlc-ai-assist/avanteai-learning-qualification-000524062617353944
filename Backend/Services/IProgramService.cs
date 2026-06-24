using Backend.Dtos;

namespace Backend.Services;

public interface IProgramService
{
    Task<List<ProgramDto>> GetAllAsync();
    Task<ProgramDto?> GetByIdAsync(Guid id);
    Task<ProgramDto> CreateAsync(CreateProgramRequest req);
    Task<ProgramDto?> UpdateAsync(Guid id, UpdateProgramRequest req);
    Task<bool> DeleteAsync(Guid id);
}
