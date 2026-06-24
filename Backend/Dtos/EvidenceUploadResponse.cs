namespace Backend.Dtos;

public record EvidenceUploadResponse(
    string UploadId,
    int RecordCount,
    List<EvidenceDto> Preview);
