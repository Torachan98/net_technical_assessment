import { apiFetch } from "@/api/client";
import type { DashboardDetail, DashboardSummary } from "@/api/types";

export function fetchDashboards() {
  return apiFetch<DashboardSummary[]>("/api/dashboards");
}

export function fetchDashboard(id: string) {
  return apiFetch<DashboardDetail>(`/api/dashboards/${id}`);
}

export function createDashboard(name: string) {
  return apiFetch<DashboardSummary>("/api/dashboards", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export function renameDashboard(id: string, name: string) {
  return apiFetch<void>(`/api/dashboards/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ name }),
  });
}

export function deleteDashboard(id: string) {
  return apiFetch<void>(`/api/dashboards/${id}`, { method: "DELETE" });
}
