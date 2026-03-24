using Microsoft.EntityFrameworkCore;
using MonitoringDashboard.Api.Domain.Entities;

namespace MonitoringDashboard.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<AppUser> Users => Set<AppUser>();
    public DbSet<Dashboard> Dashboards => Set<Dashboard>();
    public DbSet<DataSource> DataSources => Set<DataSource>();
    public DbSet<DataSourceHeader> DataSourceHeaders => Set<DataSourceHeader>();
    public DbSet<DataSourceSnapshot> DataSourceSnapshots => Set<DataSourceSnapshot>();
    public DbSet<Widget> Widgets => Set<Widget>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<AppUser>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.Username).IsUnique();
            e.Property(x => x.Username).HasMaxLength(128);
        });

        modelBuilder.Entity<Dashboard>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Name).HasMaxLength(256);
            e.HasOne(x => x.User).WithMany(u => u.Dashboards).HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<DataSource>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Name).HasMaxLength(256);
            e.Property(x => x.Description).HasMaxLength(512);
            e.Property(x => x.EndpointUrl).HasMaxLength(2048);
            e.HasOne(x => x.User).WithMany(u => u.DataSources).HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
            e.HasMany(x => x.Headers).WithOne(h => h.DataSource).HasForeignKey(h => h.DataSourceId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasMany(x => x.Snapshots).WithOne(s => s.DataSource).HasForeignKey(s => s.DataSourceId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<DataSourceHeader>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Name).HasMaxLength(256);
            e.Property(x => x.Value).HasMaxLength(4096);
        });

        modelBuilder.Entity<DataSourceSnapshot>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.ErrorMessage).HasMaxLength(4000);
            e.HasIndex(x => new { x.DataSourceId, x.CollectedAt });
        });

        modelBuilder.Entity<Widget>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Title).HasMaxLength(256);
            e.HasOne(x => x.Dashboard).WithMany(d => d.Widgets).HasForeignKey(x => x.DashboardId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.DataSource).WithMany(ds => ds.Widgets).HasForeignKey(x => x.DataSourceId).OnDelete(DeleteBehavior.Restrict);
        });
    }
}
