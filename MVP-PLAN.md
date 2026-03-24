# FlexMonitor — 7-day MVP technical plan

This document matches the requested MVP structure. **Starter code** lives in `MonitoringDashboard.Api/` and `monitoring-dashboard-web/`. **Setup steps** are in [README.md](./README.md).

---

## 1. 7-day MVP scope summary

A **single-user, demo-ready monitoring dashboard** web app: sign in with JWT, manage dashboards and JSON data sources (mock or GET-only REST), view **four widget types** (KPI, line chart, table, status) on a **fixed grid** (no drag-and-drop), with **polling-only** refresh, **last updated** timestamps, and **seeded** dashboards/widgets/sources so the UI looks useful immediately. Stack: React + TypeScript + Vite + Tailwind + TanStack Query + RHF + Zod + Recharts; ASP.NET Core (.NET 10 in this repo) + EF Core + PostgreSQL + JWT.

---

## 2. Included vs excluded

| Included | Excluded |
|----------|----------|
| Login + JWT, protected app routes | Registration, OAuth, refresh tokens, RBAC |
| Dashboard CRUD (list, create, rename, delete, detail) | Multi-tenant, sharing, folders |
| Data sources: Mock JSON + REST GET, headers JSON, interval, field mapping column | Scraping, POST bodies, WebSockets, plugins |
| Widgets: KPI, line, table, status; mapping JSON; optional thresholds | Drag layout, alerts, PDF export, AI |
| Polling (per-widget interval, min 5s); last updated display | Streaming, SSE |
| Atomic Design UI, sidebar + topbar, empty/loading/error | Report builder, marketplace |

---

## 3. Day-by-day implementation plan (1 developer)

| Day | Focus |
|-----|--------|
| **1** | Repo/solution, PostgreSQL + EF Core models + initial migration, `AppDbContext`, JWT issue/validate, login endpoint, CORS, Swagger optional |
| **2** | Dashboard + widget + data source CRUD APIs, ownership checks, `HttpClient` fetch service for REST + mock branch |
| **3** | Seed/demo data; `GET .../datasources/{id}/data` for polling; error handling + logging polish |
| **4** | Vite + React + Tailwind + routing + auth storage + TanStack Query + protected layout (Atomic folders) |
| **5** | Login (RHF+Zod), dashboard list/detail, data source form (mock vs REST) |
| **6** | Widget renderer: KPI thresholds, Recharts line, dynamic table, status card; polling + last updated |
| **7** | UX polish (empty/error states), README, demo script, smoke test both stacks |

---

## 4. Backend architecture

- **ASP.NET Core Web API** (controllers), **JWT Bearer** auth, **EF Core** + **Npgsql**.
- **Layers (lightweight):** `Domain/` (entities, enums), `Data/` (`AppDbContext`, migrations, `DbInitializer`), `DTOs/`, `Services/` (`JwtTokenService`, `DataSourceFetchService` + `IHttpClientFactory`), `Controllers/`, `Extensions/` (claims).
- **DbInitializer:** `MigrateAsync` then seed if no users.
- **Remote data:** `DataSourceFetchService` returns `{ fetchedAt, error?, payload }`; GET-only for REST in MVP.

---

## 5. Frontend architecture (Atomic Design)

| Layer | Responsibility / examples |
|-------|---------------------------|
| **Atoms** | `Button`, `Input`, `Textarea`, `Spinner`, `Badge` |
| **Molecules** | `Card`, `FormField`, `EmptyState` |
| **Organisms** | `AppSidebar`, `AppTopBar`, `WidgetRenderer` |
| **Templates** | `AppShellTemplate`, `AuthLayoutTemplate` |
| **Pages** | `LoginPage`, `DashboardListPage`, `DashboardDetailPage`, `DataSourcesPage` |
| **Cross-cutting** | `api/*`, `hooks/useAuth`, `context/AuthProvider`, `lib/jsonPath`, `providers/QueryProvider` |

---

## 6. Database schema

| Table | Key columns |
|-------|-------------|
| **Users** (`AppUser`) | `Id` (uuid), `Username` (unique), `PasswordHash`, `CreatedAt` |
| **Dashboards** | `Id`, `UserId` (FK), `Name`, `CreatedAt`, `UpdatedAt` |
| **DataSources** | `Id`, `UserId`, `Name`, `Type` (enum), `EndpointUrl`, `HttpMethod`, `HeadersJson`, `RefreshIntervalSeconds`, `FieldMappingJson`, `MockPayloadJson`, timestamps |
| **Widgets** | `Id`, `DashboardId` (FK), `DataSourceId` (FK), `Title`, `WidgetType`, `RefreshIntervalSeconds`, `MappingJson`, `ThresholdJson`, `SortOrder`, timestamps |

Relationships: User → many Dashboards; User → many DataSources; Dashboard → many Widgets; DataSource → many Widgets (delete source blocked if widgets exist).

---

## 7. API endpoint list

| Method | Path | Auth | Notes |
|--------|------|------|--------|
| POST | `/api/auth/login` | No | `{ username, password }` → JWT |
| GET | `/api/dashboards` | Yes | List summaries + widget counts |
| GET | `/api/dashboards/{id}` | Yes | Detail + ordered widgets |
| POST | `/api/dashboards` | Yes | Create |
| PATCH | `/api/dashboards/{id}` | Yes | Rename |
| DELETE | `/api/dashboards/{id}` | Yes | Cascade widgets |
| GET | `/api/datasources` | Yes | List |
| GET | `/api/datasources/{id}` | Yes | One |
| GET | `/api/datasources/{id}/data` | Yes | Fetch payload for polling |
| POST | `/api/datasources` | Yes | Create |
| PUT | `/api/datasources/{id}` | Yes | Update |
| DELETE | `/api/datasources/{id}` | Yes | Fails if widgets use it |
| GET | `/api/widgets?dashboardId=` | Yes | List |
| POST | `/api/widgets?dashboardId=` | Yes | Create |
| PUT | `/api/widgets/{id}` | Yes | Update |
| DELETE | `/api/widgets/{id}` | Yes | Delete |

---

## 8. Suggested folder structure

**Backend (`MonitoringDashboard.Api/`)**

```text
Controllers/
Data/
  AppDbContext.cs
  DbInitializer.cs
  Migrations/
Domain/
  Enums.cs
  Entities/
DTOs/
Extensions/
Services/
Program.cs
appsettings.json
```

**Frontend (`monitoring-dashboard-web/src/`)**

```text
api/
components/
  atoms/
  molecules/
  organisms/
  templates/
context/
hooks/
lib/
pages/
providers/
App.tsx
main.tsx
```

---

## 9. Starter code for backend

Implemented under `MonitoringDashboard.Api/` — controllers, entities, JWT, EF migrations (`Data/Migrations/`), fetch service, and `DbInitializer` seed.

---

## 10. Starter code for frontend

Implemented under `monitoring-dashboard-web/` — Vite proxy to API, Atomic Design components, pages, TanStack Query polling in `WidgetRenderer`, RHF+Zod on login and data sources.

---

## 11. Seed / demo data examples

- **User:** `demo` / `Demo123!` (BCrypt hash in DB).
- **Dashboards:** “Operations overview”, “Customer experience”.
- **Data sources:**  
  - Mock “App metrics” (CPU, latency, series, table rows).  
  - Mock “Service health” (status + message).  
  - REST sample: `https://jsonplaceholder.typicode.com/posts/1`.
- **Widgets:** KPIs (CPU, latency), line chart (series), table (regions), status card, one KPI on second dashboard using REST id field.

See `Data/DbInitializer.cs` for full JSON payloads.

---

## 12. README setup instructions

See **[README.md](./README.md)** (PostgreSQL, migrations, run API + web, demo login, optional `nuget.config` for private feeds).

---

## 13. Future enhancements (post-MVP)

- Drag-and-drop layout with persisted coordinates; widget templates library.
- WebSocket or SSE option alongside polling; backoff and jitter.
- User registration, refresh tokens, org/tenant and roles.
- Alert rules (threshold + channel), scheduled reports, PDF/CSV export.
- More integrations (OAuth APIs, webhooks), plugin-style connectors.
- E2E tests and CI pipeline; Helm/K8s samples.
