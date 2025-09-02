using Microsoft.EntityFrameworkCore;
using RBAC.API.Models;

namespace RBAC.API.Data
{
    // RBAC: Database context for Entity Framework
    public class RBACDbContext : DbContext
    {
        public RBACDbContext(DbContextOptions<RBACDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Content> Contents { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // RBAC: Seed default users with different roles
            var passwordHash = BCrypt.Net.BCrypt.HashPassword("password123");
            var seedDate = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc);
            
            modelBuilder.Entity<User>().HasData(
                new User
                {
                    Id = 1,
                    Username = "admin",
                    PasswordHash = passwordHash,
                    Role = "Admin",
                    Email = "admin@example.com",
                    CreatedAt = seedDate,
                    IsActive = true
                },
                new User
                {
                    Id = 2,
                    Username = "editor",
                    PasswordHash = passwordHash,
                    Role = "Editor",
                    Email = "editor@example.com",
                    CreatedAt = seedDate,
                    IsActive = true
                },
                new User
                {
                    Id = 3,
                    Username = "viewer",
                    PasswordHash = passwordHash,
                    Role = "Viewer",
                    Email = "viewer@example.com",
                    CreatedAt = seedDate,
                    IsActive = true
                }
            );

            // RBAC: Seed sample content
            modelBuilder.Entity<Content>().HasData(
                new Content
                {
                    Id = 1,
                    Title = "Welcome to RBAC System",
                    Body = "This is a sample content that demonstrates role-based access control.",
                    CreatedBy = "admin",
                    CreatedAt = seedDate
                }
            );
        }
    }
}
