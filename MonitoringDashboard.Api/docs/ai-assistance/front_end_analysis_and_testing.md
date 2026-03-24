# Front end analysis and testing
_Exported on 3/23/2026 at 18:20:47 GMT+7 from Cursor (2.6.19)_

---

**User**

On FE, I would like to analyze and full test on this part

---

**Cursor**


Exploring the project’s frontend structure and existing tests so we can analyze and plan full testing.




Exploring the frontend app structure and test coverage. Your message didn't specify which UI area—mapping the FE and gaps so we can target full tests.




Implementing full automated tests for the dashboard data pipeline (jsonPath, line/chart series resolution) and adding WidgetRenderer integration tests. You didn’t specify an exact UI area—these modules power widget charts/KPIs and had no tests.




Fixing test mocks: `mappedValues` should be `MappedValuesDto | null`, not an array.




Isolating each test with a fresh `QueryClient`: the shared `QueryProvider` singleton left the first test's never-resolving query cached, so later tests stayed stuck loading.




You didn’t name a specific screen, so this work targets the **dashboard widget pipeline** (the part that maps API JSON → charts/KPIs/status): it was largely untested while atoms/templates/login already had tests.

## FE snapshot

| Area | Role | Tests before |
|------|------|----------------|
| Auth / shell / atoms | Login, layout, Button, Card | Yes |
| **Widget JSON mapping & charts** | `jsonPath`, `lineSeriesFromPayload`, `chartSeriesFromPayload`, presets | No |
| **`WidgetRenderer`** | Fetches data, renders KPI/line/status/error | No |
| Pages (`DashboardDetailPage`, lists, data sources, SignalR) | Routing & flows | No |

## What was added

1. **`src/lib/jsonPath.test.ts`** — `getByPath` (empty path, nesting, bad segments) and `parseJson` fallbacks.  
2. **`src/lib/lineSeriesFromPayload.test.ts`** — Alpha Vantage detection, `discoverTimeSeriesObject`, sorting/parsing, `tryPointsFromObjectTimeSeries`.  
3. **`src/lib/chartSeriesFromPayload.test.ts`** — `resolveSeriesArray` fallbacks and `resolveChartSeriesPoints` (arrays + object time series).  
4. **`src/lib/widgetMappingDefaults.test.ts`** — every `WidgetType` has a default mapping; line presets are valid JSON.  
5. **`src/components/organisms/WidgetRenderer.test.tsx`** — mocked `fetchDataSourceData`, **isolated `QueryClient` per test** (avoids the global `QueryProvider` cache blocking later tests), loading/error/API error/empty line/series OK/status.

**`npm run test:run`** — **49 tests**, all passing.

## How you can go deeper

- **Coverage:** `npx vitest run --coverage` (project already has `@vitest/coverage-v8`).  
- **Still untested:** `DashboardDetailPage`, `DashboardAddWidgetPanel`, `MonitoringSignalRBridge`, `DataSourcesPage`, API clients — say which you care about and we can add tests there.

If “this part” meant something else (e.g. only login or only data sources), describe it and we can align tests to that.

