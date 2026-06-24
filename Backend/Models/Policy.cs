using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Backend.Models;

public class Policy
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    [ForeignKey(nameof(Program))]
    public Guid ProgramId { get; set; }

    [Range(0, 100)]
    public int MinScore { get; set; }

    public bool RetakeAllowed { get; set; }

    public string Exemptions { get; set; } = string.Empty;

    public Guid? CurrentVersionId { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public virtual ComplianceProgram Program { get; set; } = null!;

    public virtual ICollection<PolicyVersion> Versions { get; set; } = new List<PolicyVersion>();
}
