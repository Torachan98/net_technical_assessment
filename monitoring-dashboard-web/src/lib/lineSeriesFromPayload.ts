/**
 * Line charts expect either:
 * - An array of rows (see resolveSeriesArray in WidgetRenderer), or
 * - Object-shaped time series (e.g. Alpha Vantage): { "2026-01-01 10:00:00": { "4. close": "123", ... }, ... }
 */

import { getByPath } from "@/lib/jsonPath";

const KEY_AS_X = new Set(["__key__", "@key", "@timestamp"]);

export function isAlphaVantageStyleTimeSeries(o: unknown): o is Record<string, Record<string, unknown>> {
  if (!o || typeof o !== "object" || Array.isArray(o)) return false;
  const entries = Object.entries(o as Record<string, unknown>);
  if (entries.length < 2) return false;
  const [, v] = entries[0];
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  const innerKeys = Object.keys(v as Record<string, unknown>);
  return innerKeys.some((k) => /^\d+\.\s+/.test(k));
}

/** Skip metadata blocks; pick the first nested object that looks like a time series. */
export function discoverTimeSeriesObject(payload: unknown): Record<string, unknown> | undefined {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return undefined;
  for (const [k, v] of Object.entries(payload as Record<string, unknown>)) {
    if (/meta\s*data/i.test(k)) continue;
    if (isAlphaVantageStyleTimeSeries(v)) return v as Record<string, unknown>;
  }
  return undefined;
}

function findDefaultYKey(sampleRow: Record<string, unknown>): string {
  const keys = Object.keys(sampleRow);
  const close = keys.find((k) => /^\d+\.\s+close$/i.test(k) || k.includes("close"));
  if (close) return close;
  const numeric = keys.find((k) => /^\d+\.\s+/.test(k));
  return numeric ?? keys[0] ?? "y";
}

function parseY(raw: unknown): number {
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  const s = String(raw ?? "").replace(/,/g, "").trim();
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Converts an object keyed by timestamp (newest-first or mixed) into chart points, oldest → newest on X.
 */
export function objectTimeSeriesToPoints(
  ts: Record<string, unknown>,
  opts: { yKey?: string; xKey?: string }
): { x: string; y: number }[] {
  const firstRow = Object.values(ts).find((v) => v && typeof v === "object" && !Array.isArray(v)) as
    | Record<string, unknown>
    | undefined;
  const yKey = opts.yKey?.trim() || (firstRow ? findDefaultYKey(firstRow) : "4. close");
  const useKeyAsX = !opts.xKey?.trim() || KEY_AS_X.has(opts.xKey.trim());

  const entries = Object.entries(ts)
    .filter(([, v]) => v && typeof v === "object" && !Array.isArray(v))
    .sort(([a], [b]) => a.localeCompare(b));

  return entries.map(([timeKey, row]) => {
    const o = row as Record<string, unknown>;
    const y = parseY(o[yKey]);
    const x = useKeyAsX ? timeKey : String(o[opts.xKey!] ?? timeKey);
    return { x, y };
  });
}

export function tryPointsFromObjectTimeSeries(
  payload: unknown,
  map: { seriesPath?: string; xKey?: string; yKey?: string }
): { x: string; y: number }[] | undefined {
  let ts: Record<string, unknown> | undefined;

  if (map.seriesPath?.trim()) {
    const cur = getByPath(payload, map.seriesPath.trim());
    if (cur && isAlphaVantageStyleTimeSeries(cur)) ts = cur as Record<string, unknown>;
  }
  if (!ts) {
    const d = discoverTimeSeriesObject(payload);
    if (d) ts = d;
  }
  if (!ts) return undefined;

  const pts = objectTimeSeriesToPoints(ts, { yKey: map.yKey, xKey: map.xKey });
  return pts.length > 0 ? pts : undefined;
}
