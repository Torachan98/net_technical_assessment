namespace MonitoringDashboard.Api.Domain.Entities;

public class AppUser
{
    public Guid Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public DateTimeOffset CreatedAt { get; set; }

    public ICollection<Dashboard> Dashboards { get; set; } = new List<Dashboard>();
    public ICollection<DataSource> DataSources { get; set; } = new List<DataSource>();
}
