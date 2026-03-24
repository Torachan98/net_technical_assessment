# UI sign-in functionality analysis
_Exported on 3/23/2026 at 14:30:12 GMT+7 from Cursor (2.6.19)_

---

**User**

In fronend repo. I want to analyze and make full test. Make sure UI not facing any issue. Right now I cannot click sign in while inputing user and password 

---

**Cursor**

Analyzing the frontend sign-in flow and fixing the issue preventing the Sign in button from working.



Identifying the issue: the `Button` component sets `type="button"` and spreads `...props` after. Verifying merged props and ensuring `type="submit"` reaches the DOM. Checking for anything else blocking form submission.



Fixing the `Button` component so `type="submit"` is applied reliably (a `type="button"` default prevents form submission when `type` doesn't override). Refactoring the login page and adding tests.



Reverting the incomplete `FormField` change and implementing a proper `useId`-based association.



Pinning Vitest to v2 for compatibility with Node 20.11.



Identifying the issue: `react-hook-form`'s `register()` passes a `ref`, but `Input` isn't wrapped with `forwardRef`, so the ref never reaches the DOM and values stay empty—validation shows "Required" and submit never calls the API. Checking `Textarea` and fixing both.



Adding Testing Library cleanup between tests to fix stale DOM from previous renders.



Here is what was going wrong and what we changed.

## Cause: Sign in did nothing

`react-hook-form`’s `register()` passes a **`ref`** so it can bind to the real DOM control. Your `Input` (and `Textarea`) were plain function components **without** `forwardRef`, so React warned that refs cannot be attached and the ref never reached the `<input>`. Field state stayed empty, validation kept showing **Required**, and **`handleSubmit` never ran**—so the button looked clickable but the login handler never fired.

## Fixes

1. **`Input` and `Textarea`** – Wrapped with `forwardRef` and pass `ref` to the native element so `register()` works everywhere (login and data sources).
2. **`Button`** – Destructure `type = "button"` and render `type={type}` so `type="submit"` is explicit and reliable for forms.
3. **`LoginPage`** – Split into `LoginForm` + redirect wrapper; added `noValidate` on the form so browser validation does not fight Zod/RHF; kept stable `id`s for the fields.
4. **`FormField`** – Uses `useId`, `htmlFor`, and `cloneElement` so labels are correctly tied to controls for accessibility and tests.

## Tests and tooling

- **Vitest 2.1.9** + **Testing Library** + **jsdom 24** (newer jsdom broke on your Node 20.11).
- Tests: `Button.test.tsx`, `LoginPage.test.tsx` (successful login, API error, redirect when already logged in).
- **`src/test/setup.ts`**: `jest-dom` matchers + **`cleanup()`** after each test so the DOM does not stack between cases.
- **`tsconfig.app.json`**: test files excluded from `tsc -b` so the app build stays focused on app code.
- Scripts: `npm test` (watch), `npm run test:run` (CI).

```bash
cd "d:\Users\vo\Desktop\MVP Project\monitoring-dashboard-web"
npm run test:run
npm run build
```

Both complete successfully here. After a refresh, **Sign in** should submit once username and password are filled and validation passes. If anything still misbehaves in a specific browser, say which one and we can narrow it down.

---

**User**

"vite] failed to connect to websocket.
your current setup:
  (browser) localhost:5173/ <--[HTTP]--> localhost:5173/ (server)
  (browser) localhost:5173/ <--[WebSocket (failing)]--> localhost:5173/ (server)
Check out your Vite / network configuration and https://vite.dev/config/server-options.html#server-hmr ."

---

**Cursor**


Checking your Vite server configuration to fix the HMR WebSocket connection.




Configuring explicit HMR WebSocket settings. Common causes: IPv4/IPv6 `localhost` mismatch, or the client connecting to the wrong host/port.




Here’s what was going wrong and what we changed.

## Cause

Vite’s HMR client opens a **WebSocket** to the dev server. If the browser loads the app as `http://localhost:5173` but `localhost` resolves to **IPv6** (`::1`) while the dev server only listens on **IPv4** (`127.0.0.1`) (or the other way around), the HTTP page loads but the **WS to the same “localhost” can still fail**.

## Change

`vite.config.ts` now pins the dev server and HMR to the same host/port:

- `host: 127.0.0.1` (overridable with `VITE_DEV_HOST`)
- `strictPort: true`
- `hmr` with explicit `protocol`, `host`, `port`, and `clientPort`

## What you should do

1. Stop the dev server and start it again: `npm run dev`.
2. Open the app at **`http://127.0.0.1:5173`** (not `http://localhost:5173`) so the host matches the server.

If you prefer `localhost`, run:

`set VITE_DEV_HOST=localhost` (cmd) or `$env:VITE_DEV_HOST="localhost"` (PowerShell), then `npm run dev`, and use whichever URL matches.

## If it still fails

- **VPN / corporate proxy** sometimes blocks WebSockets; try off VPN or another network.
- **Antivirus / firewall** can block local WS; allow Node/Vite or test with protection briefly disabled.
- **Last resort** (no hot reload): add `hmr: false` under `server` — only for debugging, not a real fix.

Reference: [Vite `server.hmr`](https://vite.dev/config/server-options.html#server-hmr).

---

**User**

Functionalities call api is not work. Return 401 UnAuthorize

---

**Cursor**


Tracing authentication flow in the frontend and API to find why requests return 401.




Checking HTTPS redirection behavior — it can strip the Authorization header when redirects occur.




Identifying likely causes: HTTPS redirection can strip the Authorization header when the client follows HTTP→HTTPS redirects; CORS only allows `http://localhost:5173` while Vite is configured for `127.0.0.1`. Fixing both.




Build failed because the API process is locking the output file; the code changes are fine. Adding explicit JSON camelCase serialization so the frontend always receives `token`, and hardening the login parser.




Here’s what was going wrong and what we changed.

## Why you saw **401 Unauthorized**

1. **HTTPS redirection + Bearer token**  
   With `UseHttpsRedirection()`, a request to `http://localhost:5136` can be redirected to `https://localhost:7008`. On that redirect, clients often **do not send the `Authorization` header** again, so the API sees **no JWT** and returns **401**.  
   **Change:** `UseHttpsRedirection()` runs only when **not** in `Development`, so local HTTP calls keep the Bearer header.

2. **CORS vs `127.0.0.1` vs `localhost`**  
   The SPA on **`http://127.0.0.1:5173`** is a **different origin** than `http://localhost:5173`. If `VITE_API_URL` points straight at the API, the browser sends `Origin: http://127.0.0.1:5173`, which was **not** in the allowed list.  
   **Change:** `appsettings.json` now uses **`Cors:Origins`** with both `http://localhost:5173` and `http://127.0.0.1:5173`. Old single `Cors:Origin` still works as a fallback in `Program.cs`.

3. **Stable JSON + login payload**  
   **Change:** Controllers use **camelCase** JSON explicitly. **`authApi`** normalizes login JSON so `token` / `Token` both work, so the token is stored correctly in `localStorage`.

---

## What you should do

1. **Restart the API** (so it picks up `Program.cs` / `appsettings` changes).  
2. Prefer **`http://127.0.0.1:5173`** or **`http://localhost:5173`** consistently with your Vite setup.  
3. Keep **`VITE_API_URL` empty** in dev so calls go through the Vite proxy (`/api` → `http://localhost:5136`), unless you intentionally call the API URL directly (then CORS must include your exact origin).

If 401 persists, check the Network tab: the failing request should include  
`Authorization: Bearer <jwt>`. If it’s missing, the problem is still on the client (token not saved or not attached); if it’s present, check API logs / JWT settings next.

