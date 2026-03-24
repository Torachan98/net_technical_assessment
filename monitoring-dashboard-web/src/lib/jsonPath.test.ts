import { describe, expect, it } from "vitest";
import { getByPath, parseJson } from "./jsonPath";

describe("getByPath", () => {
  it("returns undefined for empty or whitespace path", () => {
    expect(getByPath({ a: 1 }, "")).toBeUndefined();
    expect(getByPath({ a: 1 }, "   ")).toBeUndefined();
  });

  it("returns undefined when root is null or undefined", () => {
    expect(getByPath(null, "a")).toBeUndefined();
    expect(getByPath(undefined, "a")).toBeUndefined();
  });

  it("traverses dot-separated segments", () => {
    const obj = { metrics: { cpu: 42 } };
    expect(getByPath(obj, "metrics.cpu")).toBe(42);
  });

  it("returns undefined when a segment is missing", () => {
    expect(getByPath({ a: {} }, "a.b.c")).toBeUndefined();
  });

  it("returns undefined when traversing through a non-object", () => {
    expect(getByPath({ a: "x" }, "a.b")).toBeUndefined();
  });
});

describe("parseJson", () => {
  it("parses valid JSON", () => {
    expect(parseJson<{ x?: number }>('{"x":1}', {})).toEqual({ x: 1 });
  });

  it("returns fallback on invalid JSON", () => {
    const fb = { ok: true };
    expect(parseJson("{not json", fb)).toBe(fb);
  });
});
