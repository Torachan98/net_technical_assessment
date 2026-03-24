# 7-day MVP plan for monitoring dashboard
_Exported on 3/23/2026 at 01:32:05 GMT+7 from Cursor (2.6.19)_

---

**User**

You are a senior full-stack software architect and engineer.

I want you to design and generate a STRICT 7-DAY MVP for this product:

Flexible Monitoring Dashboard Web Application

Tech stack:
- Frontend: React.js, TypeScript, Vite, Tailwind CSS, ESLint
- Frontend architecture: Atomic Design
- Backend: ASP.NET Core Web API using .NET 9 or .NET 10
- Database: PostgreSQL
- ORM: Entity Framework Core
- Auth: JWT authentication

Important constraint:
This project must be realistically buildable in only 7 days by one developer.
That means you must aggressively limit scope, avoid unnecessary complexity, and only include features essential for a demo-ready MVP.

Product idea:
A web app that displays monitoring dashboards with near-real-time data from simple data sources.

Reference inspiration:
Freeboard on GitHub for concept only, but do not copy it directly.

Goal:
Build a small but polished MVP that looks commercially useful and can be shown to a client or buyer.

STRICT MVP FEATURES FOR 7 DAYS

Include only these features:

1. Authentication
- Simple login page
- JWT auth
- Seeded demo user is acceptable
- Protected routes
- No registration page if that saves time

2. Dashboard management
- Dashboard list page
- Create dashboard
- Rename dashboard
- Delete dashboard
- Open dashboard detail page

3. Data source management
Support only:
- Mock/demo JSON source
- REST API JSON endpoint

Each data source should have:
- Name
- Source type
- Endpoint URL
- HTTP method (GET only is acceptable for MVP)
- Optional headers
- Refresh interval
- Basic JSON field mapping

Do NOT include:
- OAuth
- complex auth integrations
- website scraping
- plugin system

4. Widgets
Support only these widget types:
- KPI card
- Line chart
- Table
- Status card

Each widget should support:
- Title
- Linked data source
- Widget type
- Refresh interval
- Basic mapping for fields
- Threshold color for KPI/status

5. Refresh behavior
- Use polling only
- Refresh every 30 seconds or configurable simple interval
- Show last updated time
- No WebSockets

6. UI/UX
- Responsive SaaS-style dashboard layout
- Sidebar navigation
- Header/topbar
- Clean cards and spacing
- Good loading, empty, and error states
- Atomic Design component structure

7. Demo readiness
- Seed demo dashboards
- Seed demo widgets
- Seed demo/mock data source
- Make the application look useful immediately after startup

OUT OF SCOPE
Do NOT build these:
- drag-and-drop widget positioning
- multi-tenant architecture
- advanced RBAC
- billing
- export to PDF
- alerts engine
- notifications
- AI insights
- advanced analytics
- website scraping
- WebSocket live streaming
- plugin marketplace
- full report builder

Technical expectations:
- Keep architecture clean but simple
- Avoid overengineering
- Make pragmatic choices suitable for 7 days
- Write production-style code, but favor speed and maintainability
- Use strong typing and validation
- Use reusable components
- Separate concerns clearly

Frontend expectations:
- React + TypeScript + Vite
- Tailwind CSS
- ESLint
- Atomic Design structure:
  - atoms
  - molecules
  - organisms
  - templates
  - pages
- TanStack Query for API calls
- React Hook Form + Zod for forms
- Recharts for charts

Backend expectations:
- ASP.NET Core Web API
- EF Core
- PostgreSQL
- JWT auth
- CRUD for dashboards, widgets, and data sources
- HttpClient service to fetch remote JSON data
- Seed/demo data
- Simple error handling and logging

Please provide output in this exact order:

1. 7-day MVP scope summary
2. What is included vs excluded
3. Day-by-day implementation plan for 7 days
4. Backend architecture
5. Frontend architecture using Atomic Design
6. Database schema
7. API endpoint list
8. Suggested folder structure for frontend and backend
9. Starter code for backend
10. Starter code for frontend
11. Seed/demo data examples
12. README setup instructions
13. Future enhancements after MVP

Important implementation rules:
- Keep the product small enough to finish in 7 days
- Prefer fixed/simple layouts over drag-and-drop
- Prefer GET-based REST JSON integrations only
- Polling only, no WebSockets
- Build the most sellable and demo-friendly version possible within the limited timeframe
- Every feature must justify its inclusion for a 7-day MVP

Now generate the full MVP technical plan and starter implementation.

---

**Cursor**


Exploring the workspace, then generating the technical plan and starter implementation.




Workspace is empty. Scaffolding the backend and frontend, then adding the plan and starter code.




Adding a local `nuget.config` so restore uses only nuget.org (private feed caused 401).




Creating the frontend manually because `create-vite` requires a newer Node version.




Implementing the backend: adding entities, DbContext, services, controllers, and configuration.




Creating backend files and removing the template weather files.




Checking OpenAPI/Swagger support in the project template:




Creating the frontend: installing dependencies and adding source files.




Writing frontend configuration and source files.




Refactoring `DataSourcesPage` to use `useState` for the editing id — the previous approach was invalid.




Adding a minimal “Add widget” form on the dashboard detail page so widget creation is available in the UI (API already supports it).




Here is the full MVP plan in the order you asked for. **Runnable starter code** is in your workspace: `MonitoringDashboard.Api/` (ASP.NET Core + EF Core + PostgreSQL + JWT + seed), `monitoring-dashboard-web/` (React + Vite + Tailwind + Atomic Design + TanStack Query + RHF + Zod + Recharts), plus **`MVP-PLAN.md`**, **`README.md`**, root **`nuget.config`** (forces nuget.org if a private feed returns 401), and **`MonitoringDashboard.sln`**. This environment scaffolded **.NET 10** (SDK here did not offer `net9.0`); you can retarget to `net9.0` if your SDK supports it.

---

### 1. 7-day MVP scope summary

Single-user **FlexMonitor**: JWT login (no registration), **dashboard CRUD**, **data sources** (mock JSON or **GET** REST JSON with optional headers and refresh interval), **four widget types** on a **fixed grid** (no drag-and-drop), **polling only** with **last updated** time, strong typing and validation on both sides, **seeded** dashboards/widgets/sources for an instant demo. Backend: ASP.NET Core Web API, EF Core, PostgreSQL, `HttpClient` fetcher. Frontend: React, TypeScript, Vite, Tailwind, Atomic Design, TanStack Query, React Hook Form + Zod, Recharts.

---

### 2. What is included vs excluded

**Included:** Login + JWT, protected routes, dashboard list/detail/create/rename/delete, data source CRUD + fetch endpoint, widget create/remove on dashboard + full widget CRUD API, KPI/line/table/status rendering with mapping + KPI thresholds, polling, SaaS-style shell (sidebar + topbar), loading/empty/error patterns, demo seed.

**Excluded:** Registration/OAuth, multi-tenant/RBAC/billing, drag-and-drop layout, WebSockets, alerts engine, export/AI/plugins/scraping, advanced analytics.

---

### 3. Day-by-day implementation plan (7 days)

| Day | Deliverable |
|-----|-------------|
| 1 | Solution, EF models + migration, JWT, login, CORS |
| 2 | Dashboard / data source / widget APIs + HTTP fetch service |
| 3 | Seed data, `GET .../data`, logging and error responses |
| 4 | Vite app, routing, auth storage, QueryClient, Atomic layout |
| 5 | Login + dashboards list + data source forms |
| 6 | Widget renderer + polling + Recharts + add/remove widget UI |
| 7 | Polish, README, demo script, smoke tests |

---

### 4. Backend architecture

Thin vertical slices: **`Domain/`** (entities, enums), **`Data/`** (`AppDbContext`, migrations, **`DbInitializer`**), **`DTOs/`**, **`Services/`** (`JwtTokenService`, `DataSourceFetchService` + `IHttpClientFactory`), **`Controllers/`**, **`Extensions/`** (user id from JWT). Startup runs **migrate + seed** when the database has no users.

---

### 5. Frontend architecture (Atomic Design)

- **Atoms:** `Button`, `Input`, `Textarea`, `Spinner`, `Badge`
- **Molecules:** `Card`, `FormField`, `EmptyState`
- **Organisms:** `AppSidebar`, `AppTopBar`, `WidgetRenderer`, `DashboardAddWidgetPanel`
- **Templates:** `AppShellTemplate`, `AuthLayoutTemplate`
- **Pages:** `LoginPage`, `DashboardListPage`, `DashboardDetailPage`, `DataSourcesPage`
- **Supporting:** `api/*`, `hooks/useAuth`, `context/AuthProvider`, `lib/jsonPath`, `providers/QueryProvider`

---

### 6. Database schema

EF maps **`AppUser` → `Users`**, **`Dashboard`**, **`DataSource`**, **`Widget`** with FKs: user owns dashboards and data sources; widgets belong to a dashboard and reference a data source; deleting a data source used by widgets is blocked. JSON-ish config stored in string columns (`HeadersJson`, `FieldMappingJson`, `MockPayloadJson`, `MappingJson`, `ThresholdJson`).

---

### 7. API endpoint list

| Method | Path |
|--------|------|
| POST | `/api/auth/login` |
| GET | `/api/dashboards` |
| GET | `/api/dashboards/{id}` |
| POST | `/api/dashboards` |
| PATCH | `/api/dashboards/{id}` |
| DELETE | `/api/dashboards/{id}` |
| GET | `/api/datasources` |
| GET | `/api/datasources/{id}` |
| GET | `/api/datasources/{id}/data` |
| POST/PUT/DELETE | `/api/datasources` / `{id}` |
| GET | `/api/widgets?dashboardId=` |
| POST | `/api/widgets?dashboardId=` |
| PUT/DELETE | `/api/widgets/{id}` |

---

### 8. Suggested folder structure

See **`MVP-PLAN.md` §8** and the repo: `MonitoringDashboard.Api/` and `monitoring-dashboard-web/src/` mirror that layout.

---

### 9. Starter code for backend

Implemented under **`MonitoringDashboard.Api/`**. Entry point: **`Program.cs`**. Seed: **`Data/DbInitializer.cs`**. Fetch logic: **`Services/DataSourceFetchService.cs`**. Migrations: **`Data/Migrations/`**. Local tool: **`dotnet-tools.json`** for `dotnet-ef`.

---

### 10. Starter code for frontend

Implemented under **`monitoring-dashboard-web/`**. Entry: **`src/main.tsx`**, routes **`src/App.tsx`**, polling widgets **`src/components/organisms/WidgetRenderer.tsx`**, API **`src/api/`**.

---

### 11. Seed / demo data examples

Seeded user **`demo` / `Demo123!`**, two dashboards, three data sources (two mocks + JSONPlaceholder GET), and six widgets (KPIs, line, table, status). Full JSON is in **`MonitoringDashboard.Api/Data/DbInitializer.cs`**.

---

### 12. README setup instructions

See **[README.md](d:\Users\vo\Desktop\MVP Project\README.md)** for PostgreSQL, `dotnet tool run dotnet-ef database update`, running the API on **http://localhost:5136**, and `npm run dev` with Vite proxying **`/api`**.

---

### 13. Future enhancements after MVP

Drag-and-drop layout, WebSockets/SSE, refresh backoff, multi-tenant RBAC, alert rules and notifications, export, OAuth connectors, E2E/CI, richer widget editor (full update form in UI).

---

**Quick code pointers**

- JWT + middleware + CORS: ```1:95:d:\Users\vo\Desktop\MVP Project\MonitoringDashboard.Api\Program.cs```
- Seed: ```1:120:d:\Users\vo\Desktop\MVP Project\MonitoringDashboard.Api\Data\DbInitializer.cs```
- Widget polling UI: ```1:120:d:\Users\vo\Desktop\MVP Project\monitoring-dashboard-web\src\components\organisms\WidgetRenderer.tsx```

If you want, next step is to run **`dotnet run`** (API) and **`npm run dev`** (web) against your PostgreSQL instance and walk through the demo path once DB is migrated.

