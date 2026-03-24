using System.Text.Json;

namespace MonitoringDashboard.Api.Utilities;

/// <summary>Simple dot-path navigation for JSON objects (e.g. "data.metrics.cpu").</summary>
public static class JsonPathHelper
{
    public static JsonElement? GetByPath(JsonElement root, string? path)
    {
        if (string.IsNullOrWhiteSpace(path))
            return root;
        var parts = path.Split('.', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        var cur = root;
        foreach (var p in parts)
        {
            if (cur.ValueKind != JsonValueKind.Object || !cur.TryGetProperty(p, out var next))
                return null;
            cur = next;
        }
        return cur;
    }

    public static string? GetString(JsonElement? el)
    {
        if (el is null) return null;
        return el.Value.ValueKind switch
        {
            JsonValueKind.String => el.Value.GetString(),
            JsonValueKind.Number => el.Value.GetRawText(),
            JsonValueKind.True => "true",
            JsonValueKind.False => "false",
            JsonValueKind.Null => null,
            _ => el.Value.GetRawText()
        };
    }
}
