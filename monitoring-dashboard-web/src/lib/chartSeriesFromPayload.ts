import { tryPointsFromObjectTimeSeries } from "@/lib/lineSeriesFromPayload";
import { getByPath, parseJson } from "@/lib/jsonPath";

export function resolveSeriesArray(payload: unknown, seriesPath: string | undefined): unknown[] | undefined {
  if (Array.isArray(payload) && payload.length > 0) return payload;
  const paths = [seriesPath, "series.points", "series", "points", "data"].filter(
    (p): p is string => Boolean(p?.trim())
  );
  for (const p of paths) {
    const cur = getByPath(payload, p);
    if (Array.isArray(cur) && cur.length > 0) return cur;
  }
  return undefined;
}

function pickAxisKeys(row: Record<string, unknown>, xKey?: string, yKey?: string) {
  const xCandidates = [xKey, "t", "x", "time", "timestamp", "label"].filter(Boolean) as string[];
  const yCandidates = [yKey, "v", "y", "value"].filter(Boolean) as string[];
  const xk = xCandidates.find((k) => k in row) ?? "x";
  const yk = yCandidates.find((k) => k in row) ?? "y";
  return { xk, yk };
}

/** Shared by line and bar charts: array rows or Alpha Vantage–style object time series. */
export function resolveChartSeriesPoints(
  mappingJson: string,
  payload: unknown
): { x: string; y: number }[] | undefined {
  const map = parseJson<{ seriesPath?: string; xKey?: string; yKey?: string }>(mappingJson, {});
  const arr = resolveSeriesArray(payload, map.seriesPath);
  const first = arr?.[0] as Record<string, unknown> | undefined;
  const { xk, yk } = first ? pickAxisKeys(first, map.xKey, map.yKey) : { xk: map.xKey ?? "x", yk: map.yKey ?? "y" };

  if (arr && arr.length > 0) {
    return arr.map((row) => {
      const o = row as Record<string, unknown>;
      return { x: String(o[xk] ?? ""), y: Number(o[yk] ?? 0) };
    });
  }
  return tryPointsFromObjectTimeSeries(payload, map);
}
