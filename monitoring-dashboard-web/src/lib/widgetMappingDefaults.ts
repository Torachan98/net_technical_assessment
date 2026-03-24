import { WidgetType } from "@/api/types";

/** Default JSON mapping hints per widget type (dot paths into the fetched JSON). */
export const defaultMappingByWidgetType: Record<number, string> = {
  [WidgetType.KpiCard]: `{"valuePath":"metrics.cpu"}`,
  [WidgetType.LineChart]: `{}`,
  [WidgetType.Table]: `{"rowsPath":"rows"}`,
  [WidgetType.StatusCard]: `{"statePath":"status","labelPath":"message"}`,
  [WidgetType.BarChart]: `{}`,
  [WidgetType.GaugeCard]: `{"valuePath":"metrics.cpu","min":0,"max":100,"suffix":"%"}`,
};

/** Line chart: pick a preset, then edit paths/keys to match your API `payload` shape. */
export const lineChartMappingPresets = {
  /** Empty mapping: the app infers series array path and x/y keys (see chartSeriesFromPayload). */
  arraySeries: `{}`,
  /**
   * Object keyed by timestamp (e.g. Alpha Vantage). Change `seriesPath` to match your feed:
   * `Time Series (5min)`, `Time Series (Daily)`, etc.
   */
  objectTimeSeries: `{"seriesPath":"Time Series (5min)","xKey":"__key__","yKey":"4. close"}`,
} as const;

export type LineChartPresetId = keyof typeof lineChartMappingPresets;

export const lineChartMappingHint =
  "Line chart: leave `{}` to auto-detect the series array (`series.points`, `points`, `data`, …) and row keys (`t`/`x`/`time` vs `v`/`y`/`value`). Override with `seriesPath`, `xKey`, `yKey` when needed. For Alpha Vantage–style objects, pick the object-time-series preset or set `seriesPath` + xKey `__key__` and yKey such as `4. close`.";

export const barChartMappingHint =
  "Bar chart: same as line chart — `{}` uses auto path/key detection; add `seriesPath` / `xKey` / `yKey` only if your JSON shape needs it.";

export const gaugeMappingHint =
  "Gauge: `valuePath` (single number), optional `min`/`max` (default 0–100), optional `suffix` (e.g. `%`). Use Threshold JSON for warn/critical colors.";

/** Table: `rowsPath` points at an array of rows, or at one object (e.g. `Meta Data`) shown as key/value columns. `rowPath` is an alias for `rowsPath`. */
export const tableMappingHint =
  "Table: use `rowsPath` (or `rowPath`) into `payload`. Arrays become rows; a single object (e.g. Alpha Vantage `Meta Data`) becomes two columns: key, value.";
