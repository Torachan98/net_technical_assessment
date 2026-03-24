import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as dataSourcesApi from "@/api/dataSourcesApi";
import { DataSourceType, WidgetType, type WidgetDto } from "@/api/types";
import { WidgetRenderer } from "./WidgetRenderer";

vi.mock("@/api/dataSourcesApi");

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 0,
        retry: false,
        refetchOnWindowFocus: false,
      },
    },
  });
}

function baseWidget(overrides: Partial<WidgetDto> = {}): WidgetDto {
  return {
    id: "w1",
    dashboardId: "d1",
    dataSourceId: "ds1",
    dataSourceType: DataSourceType.RestJson,
    title: "Widget",
    widgetType: WidgetType.KpiCard,
    refreshIntervalSeconds: 30,
    mappingJson: '{"valuePath":"metrics.cpu"}',
    thresholdJson: null,
    sortOrder: 0,
    ...overrides,
  };
}

function renderWidget(widget: WidgetDto) {
  const client = createTestQueryClient();
  return render(
    <QueryClientProvider client={client}>
      <WidgetRenderer widget={widget} />
    </QueryClientProvider>
  );
}

describe("WidgetRenderer", () => {
  beforeEach(() => {
    vi.mocked(dataSourcesApi.fetchDataSourceData).mockReset();
  });

  it("shows loading state while data is pending", async () => {
    vi.mocked(dataSourcesApi.fetchDataSourceData).mockImplementation(
      () => new Promise(() => {})
    );

    renderWidget(baseWidget());

    expect(screen.getAllByRole("status", { name: /loading/i }).length).toBeGreaterThan(0);
  });

  it("renders KPI value from payload path", async () => {
    vi.mocked(dataSourcesApi.fetchDataSourceData).mockResolvedValue({
      fetchedAt: new Date().toISOString(),
      fromSnapshot: false,
      payload: { metrics: { cpu: 77 } },
      error: null,
      mappedValues: null,
    });

    renderWidget(baseWidget({ widgetType: WidgetType.KpiCard }));

    await waitFor(() => {
      expect(screen.getByText("77")).toBeInTheDocument();
    });
    expect(screen.getByRole("heading", { name: "Widget" })).toBeInTheDocument();
  });

  it("shows fetch error message", async () => {
    vi.mocked(dataSourcesApi.fetchDataSourceData).mockRejectedValue(new Error("Network down"));

    renderWidget(baseWidget());

    await waitFor(() => {
      expect(screen.getByText("Network down")).toBeInTheDocument();
    });
  });

  it("shows API-side error string when present", async () => {
    vi.mocked(dataSourcesApi.fetchDataSourceData).mockResolvedValue({
      fetchedAt: new Date().toISOString(),
      fromSnapshot: true,
      payload: null,
      error: "Upstream timeout",
      mappedValues: null,
    });

    renderWidget(baseWidget());

    await waitFor(() => {
      expect(screen.getByText("Upstream timeout")).toBeInTheDocument();
    });
  });

  it("shows empty-state copy when line chart has no series", async () => {
    vi.mocked(dataSourcesApi.fetchDataSourceData).mockResolvedValue({
      fetchedAt: new Date().toISOString(),
      fromSnapshot: false,
      payload: {},
      error: null,
      mappedValues: null,
    });

    renderWidget(
      baseWidget({
        widgetType: WidgetType.LineChart,
        mappingJson: "{}",
      })
    );

    await waitFor(() => {
      expect(screen.getByText(/No series data for this mapping/i)).toBeInTheDocument();
    });
  });

  it("renders line chart when series array is present", async () => {
    vi.mocked(dataSourcesApi.fetchDataSourceData).mockResolvedValue({
      fetchedAt: new Date().toISOString(),
      fromSnapshot: false,
      payload: [{ t: "a", v: 1 }],
      error: null,
      mappedValues: null,
    });

    renderWidget(
      baseWidget({
        widgetType: WidgetType.LineChart,
        mappingJson: "{}",
      })
    );

    await waitFor(() => {
      expect(screen.queryByText(/No series data for this mapping/i)).not.toBeInTheDocument();
    });
  });

  it("renders status badge from mapping", async () => {
    vi.mocked(dataSourcesApi.fetchDataSourceData).mockResolvedValue({
      fetchedAt: new Date().toISOString(),
      fromSnapshot: false,
      payload: { status: "healthy", message: "All good" },
      error: null,
      mappedValues: null,
    });

    renderWidget(
      baseWidget({
        widgetType: WidgetType.StatusCard,
        mappingJson: '{"statePath":"status","labelPath":"message"}',
      })
    );

    await waitFor(() => {
      expect(screen.getByText("healthy")).toBeInTheDocument();
    });
    expect(screen.getByText("All good")).toBeInTheDocument();
  });
});
