# FlexMonitor — Flexible Monitoring Dashboard (7-day MVP)

Demo-oriented monitoring dashboards with **JWT auth**, **PostgreSQL**, **polling-based** widgets (KPI, line chart, table, status), and **mock or REST GET** JSON data sources.

## Prerequisites

- [.NET SDK](https://dotnet.microsoft.com/download) **8+** (this repo targets **.NET 10**; adjust `TargetFramework` if you only have .NET 8/9).
- [Node.js](https://nodejs.org/) **20+** (for Vite/React).
- [PostgreSQL](https://www.postgresql.org/download/) 14+ running locally (or update the connection string).

## Private NuGet feeds

If restore fails against a corporate Azure Artifacts feed, this repo includes **`nuget.config`** at the solution root forcing **nuget.org** only. Remove or edit it if you need other sources.

## Database

1. Create a database (example name: `monitoring_dashboard`).
2. Set the connection string in `MonitoringDashboard.Api/appsettings.json` under `ConnectionStrings:Default`, or override with environment variable `ConnectionStrings__Default`.
3. Apply migrations (from `MonitoringDashboard.Api`):

```bash
cd MonitoringDashboard.Api
dotnet tool restore
dotnet tool run dotnet-ef database update
```

The API applies migrations and **seeds** demo data on startup if the database has no users.

## Configuration

- **JWT:** Set a long random `Jwt:Key` in production (32+ characters). Defaults are for development only.
- **CORS:** `Cors:Origin` defaults to `http://localhost:5173` for the Vite dev server.

## Run the API

```bash
cd MonitoringDashboard.Api
dotnet run --launch-profile http
```

Default HTTP URL in `launchSettings.json` is **http://localhost:5136** (HTTPS profile also available).

- Swagger UI (Development): `https://localhost:7008/swagger` or the URL shown in the console when using the `https` profile.

## Run the web app

```bash
cd monitoring-dashboard-web
npm install
npm run dev
```

Open **http://localhost:5173**. The Vite dev server **proxies** `/api` to `http://localhost:5136`.

Optional: copy `monitoring-dashboard-web/.env.example` to `.env` and set `VITE_API_URL` if the API runs elsewhere (leave empty to use the proxy).

## Demo login

| Field    | Value      |
|----------|------------|
| Username | `demo`     |
| Password | `Demo123!` |

## Production build (frontend)

```bash
cd monitoring-dashboard-web
npm run build
```

Serve `dist/` behind your static host and set `VITE_API_URL` at build time to your API origin, or configure a reverse proxy for `/api`.

## Lint

```bash
cd monitoring-dashboard-web
npm run lint
```

## Product plan

See [MVP-PLAN.md](./MVP-PLAN.md) for scope, schema, API list, and day-by-day plan.
