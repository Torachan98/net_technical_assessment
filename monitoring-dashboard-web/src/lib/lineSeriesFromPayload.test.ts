import { describe, expect, it } from "vitest";
import {
  discoverTimeSeriesObject,
  isAlphaVantageStyleTimeSeries,
  objectTimeSeriesToPoints,
  tryPointsFromObjectTimeSeries,
} from "./lineSeriesFromPayload";

describe("isAlphaVantageStyleTimeSeries", () => {
  it("returns false for non-objects and arrays", () => {
    expect(isAlphaVantageStyleTimeSeries(null)).toBe(false);
    expect(isAlphaVantageStyleTimeSeries([])).toBe(false);
    expect(isAlphaVantageStyleTimeSeries("x")).toBe(false);
  });

  it("returns false when fewer than two timestamp keys", () => {
    expect(
      isAlphaVantageStyleTimeSeries({
        "2026-01-01": { "4. close": "1" },
      })
    ).toBe(false);
  });

  it("returns true when inner rows have numbered metric keys like Alpha Vantage", () => {
    const ts = {
      "2026-01-01 10:00:00": { "4. close": "123.45" },
      "2026-01-01 10:05:00": { "4. close": "124.00" },
    };
    expect(isAlphaVantageStyleTimeSeries(ts)).toBe(true);
  });
});

describe("discoverTimeSeriesObject", () => {
  it("skips Meta Data blocks and returns the first nested Alpha Vantage–style object", () => {
    const payload = {
      "Meta Data": { foo: "bar" },
      "Time Series (5min)": {
        a: { "4. close": "1" },
        b: { "4. close": "2" },
      },
    };
    const found = discoverTimeSeriesObject(payload);
    expect(found).toEqual(payload["Time Series (5min)"]);
  });

  it("returns undefined when nothing matches", () => {
    expect(discoverTimeSeriesObject({ a: 1 })).toBeUndefined();
  });
});

describe("objectTimeSeriesToPoints", () => {
  const ts = {
    "2026-01-02": { "4. close": "10" },
    "2026-01-01": { "4. close": "5,000.5" },
  };

  it("sorts by timestamp key and maps close values", () => {
    const pts = objectTimeSeriesToPoints(ts, {});
    expect(pts).toEqual([
      { x: "2026-01-01", y: 5000.5 },
      { x: "2026-01-02", y: 10 },
    ]);
  });

  it("uses __key__ as xKey to keep object keys on X", () => {
    const pts = objectTimeSeriesToPoints(ts, { xKey: "__key__", yKey: "4. close" });
    expect(pts[0]?.x).toBe("2026-01-01");
  });

  it("uses a custom yKey when provided", () => {
    const small = {
      t1: { open: "1" },
      t2: { open: "2" },
    };
    const pts = objectTimeSeriesToPoints(small, { yKey: "open" });
    expect(pts).toEqual([
      { x: "t1", y: 1 },
      { x: "t2", y: 2 },
    ]);
  });
});

describe("tryPointsFromObjectTimeSeries", () => {
  const avPayload = {
    "Time Series (5min)": {
      "2026-01-01": { "4. close": "100" },
      "2026-01-02": { "4. close": "200" },
    },
  };

  it("resolves via seriesPath when set", () => {
    const pts = tryPointsFromObjectTimeSeries(avPayload, {
      seriesPath: "Time Series (5min)",
      xKey: "__key__",
      yKey: "4. close",
    });
    expect(pts).toEqual([
      { x: "2026-01-01", y: 100 },
      { x: "2026-01-02", y: 200 },
    ]);
  });

  it("discovers nested time series when seriesPath is absent", () => {
    const pts = tryPointsFromObjectTimeSeries(avPayload, {});
    expect(pts?.length).toBe(2);
    expect(pts?.[0]?.y).toBe(100);
  });

  it("returns undefined when payload has no usable time series", () => {
    expect(tryPointsFromObjectTimeSeries({ a: 1 }, {})).toBeUndefined();
  });
});
