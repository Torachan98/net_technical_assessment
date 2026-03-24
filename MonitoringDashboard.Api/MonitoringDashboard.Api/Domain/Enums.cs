namespace MonitoringDashboard.Api.Domain;

public enum DataSourceType
{
    Mock = 0,
    RestJson = 1
}

public enum WidgetType
{
    KpiCard = 0,
    LineChart = 1,
    Table = 2,
    StatusCard = 3,
    BarChart = 4,
    GaugeCard = 5
}

public enum HttpMethodKind
{
    Get = 0
}
