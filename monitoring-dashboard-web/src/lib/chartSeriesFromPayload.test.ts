import { describe, expect, it } from "vitest";
import { resolveChartSeriesPoints, resolveSeriesArray } from "./chartSeriesFromPayload";

describe("resolveSeriesArray", () => {
  it("returns the payload when it is a non-empty array", () => {
    const arr = [{ t: 1, v: 2 }];
    expect(resolveSeriesArray(arr, undefined)).toBe(arr);
  });

  it("tries seriesPath and common fallbacks", () => {
    const nested = { series: { points: [{ x: "a", y: 1 }] } };
    expect(resolveSeriesArray(nested, undefined)).toEqual([{ x: "a", y: 1 }]);

    const points = { points: [{ time: "t", value: 2 }] };
    expect(resolveSeriesArray(points, undefined)).toEqual([{ time: "t", value: 2 }]);

    const data = { data: [{ label: "L", value: 3 }] };
    expect(resolveSeriesArray(data, undefined)).toEqual([{ label: "L", value: 3 }]);
  });

  it("uses explicit seriesPath when provided", () => {
    const payload = { outer: { inner: [{ t: 9, v: 8 }] } };
    expect(resolveSeriesArray(payload, "outer.inner")).toEqual([{ t: 9, v: 8 }]);
  });

  it("returns undefined when no array is found", () => {
    expect(resolveSeriesArray({ a: 1 }, "missing")).toBeUndefined();
  });
});

describe("resolveChartSeriesPoints", () => {
  it("maps array rows using inferred t/v keys", () => {
    const payload = [{ t: "2026-01-01", v: 10 }];
    expect(resolveChartSeriesPoints("{}", payload)).toEqual([{ x: "2026-01-01", y: 10 }]);
  });

  it("respects mapping xKey and yKey", () => {
    const payload = [{ a: "x1", b: 2 }];
    const mapping = JSON.stringify({ xKey: "a", yKey: "b" });
    expect(resolveChartSeriesPoints(mapping, payload)).toEqual([{ x: "x1", y: 2 }]);
  });

  it("falls back to object time series when no array", () => {
    const payload = {
      series: {
        "2026-01-01": { "4. close": "50" },
        "2026-01-02": { "4. close": "60" },
      },
    };
    const mapping = JSON.stringify({ seriesPath: "series", xKey: "__key__", yKey: "4. close" });
    const pts = resolveChartSeriesPoints(mapping, payload);
    expect(pts?.length).toBe(2);
    expect(pts?.[0]).toEqual({ x: "2026-01-01", y: 50 });
  });
});
