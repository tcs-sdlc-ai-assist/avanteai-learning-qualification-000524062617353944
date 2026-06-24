using System.ComponentModel.DataAnnotations;

namespace Backend.Models;

public enum ProgramStatus
{
    Active,
    Inactive,
    Archived
}

public class ComplianceProgram
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [Required]
    public string TargetAudience { get; set; } = string.Empty;

    public DateTime? DueDate { get; set; }

    [Required]
    public ProgramStatus Status { get; set; } = ProgramStatus.Active;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public virtual ICollection<Policy> Policies { get; set; } = new List<Policy>();
}
