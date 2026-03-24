# Responsive design under 320px
_Exported on 3/23/2026 at 14:31:05 GMT+7 from Cursor (2.6.19)_

---

**User**

Implement responsive. Mak sure everything can respnsive under 320px and update test for all of them

---

**Cursor**


Exploring the project structure and locating UI components and tests so we can implement sub-320px responsiveness and update tests.




Implementing a mobile drawer for the sidebar (fixed 224px sidebar breaks layouts below ~400px), adding a `useMediaQuery` hook so tests can mock viewport behavior, tightening global/layout styles for ≤320px, and adding tests.




Fixing AppSidebar: correcting class logic for desktop vs mobile.




Fixing AppTopBar username visibility and color on narrow screens.




Here’s what was implemented for **narrow viewports (including ~320px)** and how tests were updated.

### Layout and navigation
- **`useMediaQuery`** (`src/hooks/useMediaQuery.ts`) — uses `useSyncExternalStore` so layout can follow real `matchMedia` results and tests can control them.
- **`AppShellTemplate`** — mobile drawer: backdrop, `mobileNavOpen` state, closes on route change and when crossing the `md` breakpoint.
- **`AppSidebar`** — desktop: fixed `w-56` rail. &lt;768px: off-canvas drawer (`translate`, `pointer-events-none` when closed, `aria-hidden` when closed).
- **`AppTopBar`** — stacked header on small screens, menu button when `showMenuButton`, shorter “Signed in” copy below 360px, `min-w-0` / truncation so the bar doesn’t overflow.

### Global / components
- **`index.css`** — `html { overflow-x: clip }`, `#root` `min-h: 100dvh` and `min-w-0` to limit horizontal scroll and flex overflow.
- **`Card`** — `w-full`, responsive padding, header `truncate` / `break-words`.
- **`AuthLayoutTemplate`**, **`LoginPage`** — tighter horizontal padding and `min-w-0` on the auth column.
- **`DashboardListPage`** — primary actions full-width on small screens (`w-full sm:w-auto`).
- **`Input` / `Textarea`** — `min-w-0` so they shrink inside flex layouts.
- **`WidgetRenderer`** — KPI stacks under 360px; line chart uses **`(max-width: 359px)`** via `useMediaQuery` for smaller margins and Y-axis width; shorter chart height on very narrow widths.
- **`EmptyState`** — responsive padding and `min-w-0`.

### Tests
- **`src/test/matchMedia.ts`** + **`setup.ts`** — installs a controllable `matchMedia` mock; default is **desktop** `(min-width: 768px) === true`.
- **`useMediaQuery.test.ts`**, **`AppShellTemplate.test.tsx`**, **`AuthLayoutTemplate.test.tsx`**, **`Card.test.tsx`**
- **`Button.test.tsx`** — className merge for responsive utilities.
- **`LoginPage.test.tsx`** — card shell uses full width.

`npm run test:run`, `npm run build`, and `npm run lint` all succeed.

To verify at 320px in the browser: DevTools → responsive mode → width **320**; you should get the drawer menu, no horizontal page scroll, and stacked KPIs / compact charts.

