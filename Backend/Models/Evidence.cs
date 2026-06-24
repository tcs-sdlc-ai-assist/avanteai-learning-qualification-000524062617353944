using System.ComponentModel.DataAnnotations;

namespace Backend.Models;

public enum ValidationStatus
{
    Pending,
    Validated,
    Exception
}

public enum ConfidenceLevel
{
    None,
    High,
    Medium,
    Low
}

public class Evidence
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public string EmployeeId { get; set; } = string.Empty;

    [Required]
    public string ProgramId { get; set; } = string.Empty;

    [Required]
    public string Course { get; set; } = string.Empty;

    public int? Score { get; set; }

    public DateTime CompletionDate { get; set; } = DateTime.UtcNow;

    [Required]
    public string UploadedBy { get; set; } = string.Empty;

    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;

    [Required]
    public ValidationStatus ValidationStatus { get; set; } = ValidationStatus.Pending;

    [Required]
    public ConfidenceLevel ConfidenceScore { get; set; } = ConfidenceLevel.None;

    public bool ExceptionFlag { get; set; }

    public virtual ICollection<ComplianceException> Exceptions { get; set; } = new List<ComplianceException>();
}
