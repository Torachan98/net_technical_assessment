namespace MonitoringDashboard.Api.Domain.Entities;

public class Dashboard
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string Name { get; set; } = string.Empty;
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }

    public AppUser User { get; set; } = null!;
    public ICollection<Widget> Widgets { get; set; } = new List<Widget>();
}
