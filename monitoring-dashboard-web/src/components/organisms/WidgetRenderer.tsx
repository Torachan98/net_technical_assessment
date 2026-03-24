import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ReactNode } from "react";
import { fetchDataSourceData } from "@/api/dataSourcesApi";
import type { WidgetDto } from "@/api/types";
import { DataSourceType, WidgetType } from "@/api/types";
import { resolveChartSeriesPoints } from "@/lib/chartSeriesFromPayload";
import { Badge } from "@/components/atoms/Badge";
import { Spinner } from "@/components/atoms/Spinner";
import { Card, CardBody, CardHeader } from "@/components/molecules/Card";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { getByPath, parseJson } from "@/lib/jsonPath";

function kpiTone(
  value: number,
  t: { warn?: number; critical?: number } | undefined
): "ok" | "warn" | "bad" {
  if (t?.critical != null && !Number.isNaN(value) && value >= t.critical) return "bad";
  if (t?.warn != null && !Number.isNaN(value) && value >= t.warn) return "warn";
  return "ok";
}

function statusTone(state: string): "ok" | "warn" | "bad" {
  const s = state.toLowerCase();
  if (["ok", "healthy", "up", "running", "active", "none", "operational"].some((x) => s.includes(x)))
    return "ok";
  if (["degraded", "warn", "warning", "slow"].some((x) => s.includes(x))) return "warn";
  if (["down", "error", "failed", "outage"].some((x) => s.includes(x))) return "bad";
  return "warn";
}

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export function WidgetRenderer({ widget, headerActions }: { widget: WidgetDto; headerActions?: ReactNode }) {
  const intervalMs = Math.max(widget.refreshIntervalSeconds || 30, 5) * 1000;
  const isMockSource = widget.dataSourceType === DataSourceType.Mock;

  const q = useQuery({
    queryKey: ["ds-data", widget.dataSourceId],
    queryFn: () => fetchDataSourceData(widget.dataSourceId),
    // REST snapshots refresh on the server; MonitoringSignalRBridge invalidates this query. Mock has no collector push.
    refetchInterval: isMockSource ? intervalMs : false,
  });

  const subtitle = q.data?.fetchedAt ? (
    <span className="flex flex-wrap items-center gap-2">
      <span>Last updated: {formatTime(q.data.fetchedAt)}</span>
      {q.data.fromSnapshot ? (
        <span className="rounded bg-slate-700/80 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-slate-300">
          Snapshot
        </span>
      ) : null}
    </span>
  ) : q.isLoading ? (
    <span className="flex items-center gap-2">
      <Spinner className="h-3 w-3" /> Loading…
    </span>
  ) : null;

  return (
    <Card className="h-full min-h-[140px]">
      <CardHeader title={widget.title} subtitle={subtitle} action={headerActions} />
      <CardBody className="min-h-[100px]">
        {q.isLoading && !q.data ? (
          <div className="flex h-24 items-center justify-center">
            <Spinner />
          </div>
        ) : q.isError ? (
          <p className="text-sm text-red-400">{(q.error as Error).message}</p>
        ) : q.data?.error ? (
          <p className="text-sm text-amber-300">{q.data.error}</p>
        ) : (
          <WidgetBody widget={widget} payload={q.data?.payload} />
        )}
      </CardBody>
    </Card>
  );
}

function WidgetBody({ widget, payload }: { widget: WidgetDto; payload: unknown }) {
  switch (widget.widgetType) {
    case WidgetType.KpiCard:
      return <KpiBody mappingJson={widget.mappingJson} thresholdJson={widget.thresholdJson} payload={payload} />;
    case WidgetType.LineChart:
      return <LineBody mappingJson={widget.mappingJson} payload={payload} />;
    case WidgetType.BarChart:
      return <BarBody mappingJson={widget.mappingJson} payload={payload} />;
    case WidgetType.GaugeCard:
      return <GaugeBody mappingJson={widget.mappingJson} thresholdJson={widget.thresholdJson} payload={payload} />;
    case WidgetType.Table:
      return <TableBody mappingJson={widget.mappingJson} payload={payload} />;
    case WidgetType.StatusCard:
      return <StatusBody mappingJson={widget.mappingJson} payload={payload} />;
    default:
      return <p className="text-sm text-slate-500">Unsupported widget type.</p>;
  }
}

function KpiBody({
  mappingJson,
  thresholdJson,
  payload,
}: {
  mappingJson: string;
  thresholdJson: string | null;
  payload: unknown;
}) {
  const map = parseJson<{ valuePath?: string }>(mappingJson, {});
  const thr = parseJson<{ warn?: number; critical?: number }>(thresholdJson ?? "{}", {});
  const raw = map.valuePath ? getByPath(payload, map.valuePath) : payload;
  const num = typeof raw === "number" ? raw : Number(raw);
  const display = raw === undefined || raw === null ? "—" : String(raw);
  const tone = Number.isFinite(num) ? kpiTone(num, thr) : "ok";

  return (
    <div className="flex flex-col gap-2 min-[360px]:flex-row min-[360px]:items-baseline min-[360px]:justify-between min-[360px]:gap-3">
      <span className="min-w-0 break-words text-2xl font-semibold tracking-tight text-slate-50 min-[360px]:text-3xl">
        {display}
      </span>
      <Badge tone={tone === "ok" ? "ok" : tone === "warn" ? "warn" : "bad"}>
        {tone === "ok" ? "Normal" : tone === "warn" ? "Watch" : "Alert"}
      </Badge>
    </div>
  );
}

function LineBody({ mappingJson, payload }: { mappingJson: string; payload: unknown }) {
  const compactChart = useMediaQuery("(max-width: 359px)");
  const data = resolveChartSeriesPoints(mappingJson, payload);

  if (!data || data.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        No series data for this mapping. With <code className="text-slate-400">{"{}"}</code> the chart tries common array
        paths and row keys; or set <code className="text-slate-400">seriesPath</code>, <code className="text-slate-400">
          xKey
        </code>
        , <code className="text-slate-400">yKey</code> explicitly. Object time series (e.g. Alpha Vantage) need a preset or{" "}
        <code className="text-slate-400">seriesPath</code> + <code className="text-slate-400">__key__</code> /{" "}
        <code className="text-slate-400">4. close</code>.
      </p>
    );
  }

  return (
    <div className="h-44 w-full min-h-[176px] min-[360px]:h-52 min-[360px]:min-h-[208px]">
      <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={176}>
        <LineChart data={data} margin={{ top: 4, right: compactChart ? 4 : 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="x" tick={{ fill: "#94a3b8", fontSize: compactChart ? 10 : 11 }} />
          <YAxis tick={{ fill: "#94a3b8", fontSize: compactChart ? 10 : 11 }} width={compactChart ? 28 : 36} />
          <Tooltip
            contentStyle={{ background: "#1a222d", border: "1px solid #334155", borderRadius: 8 }}
            labelStyle={{ color: "#e2e8f0" }}
          />
          <Line type="monotone" dataKey="y" stroke="#60a5fa" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function BarBody({ mappingJson, payload }: { mappingJson: string; payload: unknown }) {
  const compactChart = useMediaQuery("(max-width: 359px)");
  const data = resolveChartSeriesPoints(mappingJson, payload);

  if (!data || data.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        No series data for this bar chart. Use <code className="text-slate-400">{"{}"}</code> for auto-detection, or set{" "}
        <code className="text-slate-400">seriesPath</code>, <code className="text-slate-400">xKey</code>,{" "}
        <code className="text-slate-400">yKey</code> like the line chart.
      </p>
    );
  }

  return (
    <div className="h-44 w-full min-h-[176px] min-[360px]:h-52 min-[360px]:min-h-[208px]">
      <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={176}>
        <BarChart data={data} margin={{ top: 4, right: compactChart ? 4 : 8, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <XAxis dataKey="x" tick={{ fill: "#94a3b8", fontSize: compactChart ? 9 : 10 }} tickLine={false} />
          <YAxis tick={{ fill: "#94a3b8", fontSize: compactChart ? 10 : 11 }} width={compactChart ? 28 : 36} />
          <Tooltip
            contentStyle={{ background: "#1a222d", border: "1px solid #334155", borderRadius: 8 }}
            labelStyle={{ color: "#e2e8f0" }}
          />
          <Bar dataKey="y" fill="#34d399" radius={[4, 4, 0, 0]} maxBarSize={48} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function GaugeBody({
  mappingJson,
  thresholdJson,
  payload,
}: {
  mappingJson: string;
  thresholdJson: string | null;
  payload: unknown;
}) {
  const map = parseJson<{ valuePath?: string; min?: number; max?: number; suffix?: string }>(mappingJson, {});
  const thr = parseJson<{ warn?: number; critical?: number }>(thresholdJson ?? "{}", {});
  const min = map.min ?? 0;
  const max = map.max ?? 100;
  const raw = map.valuePath ? getByPath(payload, map.valuePath) : payload;
  const num = typeof raw === "number" ? raw : Number(raw);
  const display = raw === undefined || raw === null ? "—" : String(raw);
  const value = Number.isFinite(num) ? num : 0;
  const span = max - min;
  const pct = span > 0 ? Math.min(100, Math.max(0, ((value - min) / span) * 100)) : 0;
  const tone = Number.isFinite(num) ? kpiTone(num, thr) : "ok";
  const fillColor = tone === "bad" ? "#f87171" : tone === "warn" ? "#fbbf24" : "#4ade80";

  const pieData = [
    { name: "v", value: pct },
    { name: "rest", value: Math.max(0, 100 - pct) },
  ];

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-40 w-full max-w-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="75%"
              startAngle={180}
              endAngle={0}
              innerRadius={58}
              outerRadius={78}
              dataKey="value"
              stroke="none"
              paddingAngle={0}
            >
              <Cell fill={fillColor} />
              <Cell fill="#1e293b" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-x-0 bottom-1 flex flex-col items-center text-center">
          <span className="text-2xl font-semibold tabular-nums text-slate-50">
            {Number.isFinite(num) ? num.toLocaleString(undefined, { maximumFractionDigits: 2 }) : display}
            {map.suffix ? <span className="ml-0.5 text-base font-medium text-slate-400">{map.suffix}</span> : null}
          </span>
          <span className="text-[10px] uppercase tracking-wide text-slate-500">
            {min} – {max}
          </span>
        </div>
      </div>
    </div>
  );
}

/** Table: array of row objects, or one object (e.g. Alpha Vantage `Meta Data`) → key / value rows. */
function normalizeTableRows(raw: unknown): Record<string, unknown>[] | undefined {
  if (Array.isArray(raw) && raw.length > 0) {
    return raw as Record<string, unknown>[];
  }
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const o = raw as Record<string, unknown>;
    const entries = Object.entries(o);
    if (entries.length === 0) return undefined;
    return entries.map(([key, value]) => ({
      key,
      value:
        value === null || value === undefined
          ? ""
          : typeof value === "object"
            ? JSON.stringify(value)
            : String(value),
    }));
  }
  return undefined;
}

function TableBody({ mappingJson, payload }: { mappingJson: string; payload: unknown }) {
  const map = parseJson<{ rowsPath?: string; rowPath?: string }>(mappingJson, {});
  const path = map.rowsPath?.trim() || map.rowPath?.trim();
  const atPath = path ? getByPath(payload, path) : payload;
  const rows = normalizeTableRows(atPath);
  if (!rows || rows.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        No rows for this mapping. Use <code className="text-slate-400">rowsPath</code> (or{" "}
        <code className="text-slate-400">rowPath</code>) pointing to an array, or an object like{" "}
        <code className="text-slate-400">Meta Data</code>.
      </p>
    );
  }
  const first = rows[0] as Record<string, unknown>;
  const cols = Object.keys(first).slice(0, 8);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-slate-700 text-slate-400">
            {cols.map((c) => (
              <th key={c} className="pb-2 pr-3 font-medium">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="text-slate-200">
          {rows.slice(0, 12).map((row, i) => (
            <tr key={i} className="border-b border-slate-800/80">
              {cols.map((c) => (
                <td key={c} className="py-2 pr-3">
                  {String((row as Record<string, unknown>)[c] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatusBody({ mappingJson, payload }: { mappingJson: string; payload: unknown }) {
  const map = parseJson<{ statePath?: string; labelPath?: string }>(mappingJson, {});
  const stateRaw = map.statePath ? getByPath(payload, map.statePath) : getByPath(payload, "status");
  const labelRaw = map.labelPath ? getByPath(payload, map.labelPath) : getByPath(payload, "message");
  const state = stateRaw === undefined || stateRaw === null ? "unknown" : String(stateRaw);
  const label = labelRaw === undefined || labelRaw === null ? "" : String(labelRaw);
  const tone = statusTone(state);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Badge tone={tone === "ok" ? "ok" : tone === "warn" ? "warn" : "bad"}>{state}</Badge>
      </div>
      {label ? <p className="text-sm text-slate-400">{label}</p> : null}
    </div>
  );
}
