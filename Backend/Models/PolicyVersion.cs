using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Backend.Models;

public class PolicyVersion
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    [ForeignKey(nameof(Policy))]
    public Guid PolicyId { get; set; }

    [Required]
    public int VersionNumber { get; set; }

    [Required]
    public string ChangedBy { get; set; } = string.Empty;

    public DateTime ChangedAt { get; set; } = DateTime.UtcNow;

    [Required]
    public string Changeset { get; set; } = string.Empty;

    public virtual Policy Policy { get; set; } = null!;
}
