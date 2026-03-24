import { describe, expect, it } from "vitest";
import { WidgetType } from "@/api/types";
import {
  defaultMappingByWidgetType,
  lineChartMappingPresets,
} from "./widgetMappingDefaults";

describe("defaultMappingByWidgetType", () => {
  it("has a default mapping string for each widget type", () => {
    for (const wt of Object.values(WidgetType) as number[]) {
      expect(typeof defaultMappingByWidgetType[wt]).toBe("string");
      expect(defaultMappingByWidgetType[wt].length).toBeGreaterThan(0);
    }
  });
});

describe("lineChartMappingPresets", () => {
  it("exposes parseable JSON strings", () => {
    expect(() => JSON.parse(lineChartMappingPresets.arraySeries)).not.toThrow();
    expect(() => JSON.parse(lineChartMappingPresets.objectTimeSeries)).not.toThrow();
  });
});
