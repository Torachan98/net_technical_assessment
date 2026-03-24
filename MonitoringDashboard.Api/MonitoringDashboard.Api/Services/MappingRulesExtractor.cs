using System.Globalization;
using System.Text.Json;
using MonitoringDashboard.Api.Utilities;

namespace MonitoringDashboard.Api.Services;

public sealed class MappingRulesConfig
{
    public string? LabelField { get; set; }
    public string? ValueField { get; set; }
    public string? TimestampField { get; set; }
}

public static class MappingRulesExtractor
{
    public static MappingRulesConfig? Parse(string? json)
    {
        if (string.IsNullOrWhiteSpace(json) || json == "{}")
            return null;
        try
        {
            return JsonSerializer.Deserialize<MappingRulesConfig>(json);
        }
        catch
        {
            return null;
        }
    }

    public static (string? Label, string? Value, DateTimeOffset? Timestamp) Extract(
        MappingRulesConfig? rules,
        JsonElement root)
    {
        if (rules is null)
            return (null, null, null);

        string? label = null;
        string? value = null;
        DateTimeOffset? ts = null;

        if (!string.IsNullOrWhiteSpace(rules.LabelField))
        {
            var el = JsonPathHelper.GetByPath(root, rules.LabelField);
            label = JsonPathHelper.GetString(el);
        }

        if (!string.IsNullOrWhiteSpace(rules.ValueField))
        {
            var el = JsonPathHelper.GetByPath(root, rules.ValueField);
            value = JsonPathHelper.GetString(el);
        }

        if (!string.IsNullOrWhiteSpace(rules.TimestampField))
        {
            var el = JsonPathHelper.GetByPath(root, rules.TimestampField);
            var s = JsonPathHelper.GetString(el);
            if (!string.IsNullOrEmpty(s) && DateTimeOffset.TryParse(s, CultureInfo.InvariantCulture,
                    DateTimeStyles.AssumeUniversal | DateTimeStyles.AdjustToUniversal, out var parsed))
                ts = parsed;
            else if (el is JsonElement je && je.ValueKind == JsonValueKind.Number && je.TryGetInt64(out var unix))
            {
                try
                {
                    ts = DateTimeOffset.FromUnixTimeSeconds(unix);
                }
                catch
                {
                    /* ignore */
                }
            }
        }

        return (label, value, ts);
    }
}
