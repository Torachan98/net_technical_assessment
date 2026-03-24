import { apiFetch } from "@/api/client";
import type { WidgetDto } from "@/api/types";

export interface UpsertWidgetBody {
  title: string;
  dataSourceId: string;
  widgetType: number;
  refreshIntervalSeconds: number;
  /** Omit to let the server apply the default mapping for the widget type. */
  mappingJson?: string | null;
  thresholdJson?: string | null;
  sortOrder: number;
}

/** Build a PUT body from an existing widget (e.g. reorder without changing other fields). */
export function upsertBodyFromWidget(w: WidgetDto, sortOrder: number): UpsertWidgetBody {
  return {
    title: w.title,
    dataSourceId: w.dataSourceId,
    widgetType: w.widgetType,
    refreshIntervalSeconds: w.refreshIntervalSeconds,
    mappingJson: w.mappingJson,
    thresholdJson: w.thresholdJson,
    sortOrder,
  };
}

export function fetchWidgets(dashboardId: string) {
  return apiFetch<WidgetDto[]>(`/api/widgets?dashboardId=${encodeURIComponent(dashboardId)}`);
}

function upsertBodyJson(body: UpsertWidgetBody) {
  const { mappingJson, ...rest } = body;
  const payload =
    mappingJson === undefined || mappingJson === null
      ? rest
      : { ...rest, mappingJson };
  return JSON.stringify(payload);
}

export function createWidget(dashboardId: string, body: UpsertWidgetBody) {
  return apiFetch<WidgetDto>(
    `/api/widgets?dashboardId=${encodeURIComponent(dashboardId)}`,
    { method: "POST", body: upsertBodyJson(body) }
  );
}

export function updateWidget(id: string, body: UpsertWidgetBody) {
  return apiFetch<WidgetDto>(`/api/widgets/${id}`, {
    method: "PUT",
    body: upsertBodyJson(body),
  });
}

export function deleteWidget(id: string) {
  return apiFetch<void>(`/api/widgets/${id}`, { method: "DELETE" });
}
