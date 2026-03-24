import { apiFetch } from "@/api/client";
import type {
  DataSourceDataResponse,
  DataSourceDto,
  DataSourceHeaderDto,
  DataSourceSnapshotDto,
} from "@/api/types";

const base = "/api/data-sources";

export function fetchDataSources() {
  return apiFetch<DataSourceDto[]>(base);
}

export function fetchDataSourceData(id: string) {
  return apiFetch<DataSourceDataResponse>(`${base}/${id}/data`);
}

export function fetchDataSourceLatest(id: string) {
  return apiFetch<{ snapshot: DataSourceSnapshotDto | null; payload: unknown }>(`${base}/${id}/latest`);
}

export function fetchDataSourceSnapshots(id: string, take = 50, skip = 0) {
  return apiFetch<DataSourceSnapshotDto[]>(
    `${base}/${id}/snapshots?take=${take}&skip=${skip}`
  );
}

export function testDataSource(id: string) {
  return apiFetch<DataSourceDataResponse>(`${base}/${id}/test`, { method: "POST" });
}

export interface UpsertDataSourceBody {
  name: string;
  description?: string | null;
  isEnabled: boolean;
  type: number;
  endpointUrl?: string | null;
  httpMethod?: number;
  headersJson?: string | null;
  headers?: DataSourceHeaderDto[];
  refreshIntervalSeconds: number;
  fieldMappingJson: string;
  mappingRulesJson: string;
  mockPayloadJson?: string | null;
}

export function createDataSource(body: UpsertDataSourceBody) {
  return apiFetch<DataSourceDto>(base, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function updateDataSource(id: string, body: UpsertDataSourceBody) {
  return apiFetch<DataSourceDto>(`${base}/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export function deleteDataSource(id: string) {
  return apiFetch<void>(`${base}/${id}`, { method: "DELETE" });
}
