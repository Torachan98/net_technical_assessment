import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { setMatchMedia } from "@/test/matchMedia";
import { useMediaQuery } from "./useMediaQuery";

describe("useMediaQuery", () => {
  it("returns false when the query does not match", () => {
    setMatchMedia("(min-width: 768px)", false);
    const { result } = renderHook(() => useMediaQuery("(min-width: 768px)"));
    expect(result.current).toBe(false);
  });

  it("returns true when the query matches", () => {
    setMatchMedia("(min-width: 768px)", true);
    const { result } = renderHook(() => useMediaQuery("(min-width: 768px)"));
    expect(result.current).toBe(true);
  });

  it("updates when matchMedia changes", () => {
    setMatchMedia("(max-width: 359px)", false);
    const { result } = renderHook(() => useMediaQuery("(max-width: 359px)"));
    expect(result.current).toBe(false);
    act(() => setMatchMedia("(max-width: 359px)", true));
    expect(result.current).toBe(true);
  });
});
