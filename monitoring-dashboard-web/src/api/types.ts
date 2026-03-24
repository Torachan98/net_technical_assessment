export const DataSourceType = { Mock: 0, RestJson: 1 } as const;
export const WidgetType = {
  KpiCard: 0,
  LineChart: 1,
  Table: 2,
  StatusCard: 3,
  BarChart: 4,
  GaugeCard: 5,
} as const;

export type DataSourceTypeN = (typeof DataSourceType)[keyof typeof DataSourceType];
export type WidgetTypeN = (typeof WidgetType)[keyof typeof WidgetType];

export interface LoginResponse {
  token: string;
  expiresAt: string;
  username: string;
}

export interface DashboardSummary {
  id: string;
  name: string;
  updatedAt: string;
  widgetCount: number;
}

export interface WidgetDto {
  id: string;
  dashboardId: string;
  dataSourceId: string;
  /** 0 = mock (client may poll); 1 = REST (server collector + SignalR). */
  dataSourceType: DataSourceTypeN;
  title: string;
  widgetType: WidgetTypeN;
  refreshIntervalSeconds: number;
  mappingJson: string;
  thresholdJson: string | null;
  sortOrder: number;
}

export interface DashboardDetail {
  id: string;
  name: string;
  updatedAt: string;
  widgets: WidgetDto[];
}

export interface DataSourceHeaderDto {
  name: string;
  value: string;
}

export interface DataSourceDto {
  id: string;
  name: string;
  description: string | null;
  isEnabled: boolean;
  type: DataSourceTypeN;
  endpointUrl: string | null;
  httpMethod: number;
  headersJson: string | null;
  headers: DataSourceHeaderDto[];
  refreshIntervalSeconds: number;
  fieldMappingJson: string;
  mappingRulesJson: string;
  mockPayloadJson: string | null;
  lastFetchedAt: string | null;
  lastSuccessAt: string | null;
  lastErrorMessage: string | null;
}

export interface MappedValuesDto {
  label: string | null;
  value: string | null;
  /** ISO timestamp from API when timestampField maps to a date */
  timestamp: string | null;
}

export interface DataSourceDataResponse {
  fetchedAt: string;
  error: string | null;
  payload: unknown;
  snapshotId?: string | null;
  fromSnapshot?: boolean;
  mappedValues?: MappedValuesDto | null;
}

export interface DataSourceSnapshotDto {
  id: string;
  dataSourceId: string;
  collectedAt: string;
  success: boolean;
  httpStatusCode: number | null;
  errorMessage: string | null;
  rawPayloadJson: string | null;
  mappedValues: MappedValuesDto | null;
  durationMs: number;
}
