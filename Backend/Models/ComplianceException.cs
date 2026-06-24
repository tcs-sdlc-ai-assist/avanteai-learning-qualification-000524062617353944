using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Backend.Models;

public enum ExceptionStatus
{
    Pending,
    Approved,
    Overridden,
    Rejected
}

public class ComplianceException
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    [ForeignKey(nameof(Evidence))]
    public Guid EvidenceId { get; set; }

    [Required]
    public string Reason { get; set; } = string.Empty;

    [Required]
    public string Confidence { get; set; } = string.Empty;

    [Required]
    public ExceptionStatus Status { get; set; } = ExceptionStatus.Pending;

    public string? JustificationText { get; set; }

    public string? ReviewedBy { get; set; }

    public DateTime? ReviewedAt { get; set; }

    public DateTime SLADeadline { get; set; } = DateTime.UtcNow;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public virtual Evidence Evidence { get; set; } = null!;
}
