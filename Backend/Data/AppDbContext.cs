using Microsoft.EntityFrameworkCore;
using Backend.Models;

namespace Backend.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<ComplianceProgram> Programs => Set<ComplianceProgram>();
    public DbSet<Policy> Policies => Set<Policy>();
    public DbSet<PolicyVersion> PolicyVersions => Set<PolicyVersion>();
    public DbSet<Evidence> Evidences => Set<Evidence>();
    public DbSet<ComplianceException> ComplianceExceptions => Set<ComplianceException>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<Alert> Alerts => Set<Alert>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Evidence: unique constraint on EmployeeId + Course + CompletionDate
        modelBuilder.Entity<Evidence>()
            .HasIndex(e => new { e.EmployeeId, e.Course, e.CompletionDate })
            .IsUnique();

        // ComplianceException: index on Status + SLADeadline
        modelBuilder.Entity<ComplianceException>()
            .HasIndex(e => new { e.Status, e.SLADeadline });

        // AuditLog: index on UserId + Timestamp
        modelBuilder.Entity<AuditLog>()
            .HasIndex(a => new { a.UserId, a.Timestamp });

        // Alert: index on UserId + IsRead
        modelBuilder.Entity<Alert>()
            .HasIndex(a => new { a.UserId, a.IsRead });

        // FK: ComplianceException → Evidence (Restrict delete)
        modelBuilder.Entity<ComplianceException>()
            .HasOne(e => e.Evidence)
            .WithMany(ev => ev.Exceptions)
            .HasForeignKey(e => e.EvidenceId)
            .OnDelete(DeleteBehavior.Restrict);

        // FK: Policy → ComplianceProgram (Restrict delete)
        modelBuilder.Entity<Policy>()
            .HasOne(p => p.Program)
            .WithMany(cp => cp.Policies)
            .HasForeignKey(p => p.ProgramId)
            .OnDelete(DeleteBehavior.Restrict);

        // FK: PolicyVersion → Policy (Restrict delete)
        modelBuilder.Entity<PolicyVersion>()
            .HasOne(pv => pv.Policy)
            .WithMany(p => p.Versions)
            .HasForeignKey(pv => pv.PolicyId)
            .OnDelete(DeleteBehavior.Restrict);

        // Enum conversions stored as strings
        modelBuilder.Entity<Evidence>()
            .Property(e => e.ValidationStatus)
            .HasConversion<string>();
        modelBuilder.Entity<Evidence>()
            .Property(e => e.ConfidenceScore)
            .HasConversion<string>();
        modelBuilder.Entity<ComplianceProgram>()
            .Property(p => p.Status)
            .HasConversion<string>();
        modelBuilder.Entity<ComplianceException>()
            .Property(e => e.Status)
            .HasConversion<string>();

        // Seed users with BCrypt-hashed passwords (fixed Guids for idempotent EnsureCreated)
        var adminId = Guid.Parse("11111111-1111-1111-1111-111111111111");
        var managerId = Guid.Parse("22222222-2222-2222-2222-222222222222");

        modelBuilder.Entity<User>().HasData(
            new User
            {
                Id = adminId,
                Name = "Admin User",
                Email = "admin@avante.ai",
                PasswordHash = "$2a$11$K3rGMJZ0QxYTmkNMRZv5aeQIwSHFHMa3CkLNBuamu/V8gdkYOSMZG",
                Role = "Admin",
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new User
            {
                Id = managerId,
                Name = "Learning Manager",
                Email = "manager@avante.ai",
                PasswordHash = "$2a$11$K3rGMJZ0QxYTmkNMRZv5aeQIwSHFHMa3CkLNBuamu/V8gdkYOSMZG",
                Role = "LearningManager",
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        );
    }
}
