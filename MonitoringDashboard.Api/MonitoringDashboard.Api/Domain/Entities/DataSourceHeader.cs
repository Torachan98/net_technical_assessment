namespace MonitoringDashboard.Api.Domain.Entities;

public class DataSourceHeader
{
    public Guid Id { get; set; }
    public Guid DataSourceId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;

    public DataSource DataSource { get; set; } = null!;
}
