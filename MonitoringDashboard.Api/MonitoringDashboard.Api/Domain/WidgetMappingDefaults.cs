namespace MonitoringDashboard.Api.Domain;

public static class WidgetMappingDefaults
{
    public static string GetDefault(WidgetType type) => type switch
    {
        WidgetType.KpiCard => """{"valuePath":"metrics.cpu"}""",
        WidgetType.LineChart => """{}""",
        WidgetType.Table => """{"rowsPath":"rows"}""",
        WidgetType.StatusCard => """{"statePath":"status","labelPath":"message"}""",
        WidgetType.BarChart => """{}""",
        WidgetType.GaugeCard => """{"valuePath":"metrics.cpu","min":0,"max":100,"suffix":"%"}""",
        _ => "{}"
    };

    /// <summary>True when the client did not supply a usable mapping (omit, blank, or empty object).</summary>
    public static bool ShouldUseDefaultMapping(string? mappingJson)
    {
        if (string.IsNullOrWhiteSpace(mappingJson))
            return true;
        return mappingJson.Trim() == "{}";
    }
}
