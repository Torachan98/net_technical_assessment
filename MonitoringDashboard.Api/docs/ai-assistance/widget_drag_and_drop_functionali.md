# Widget drag-and-drop functionality
_Exported on 3/23/2026 at 15:50:36 GMT+7 from Cursor (2.6.19)_

---

**User**

Widget. I want it can drag position in an dashboard

---

**Cursor**


Exploring the project to find how the dashboard and widgets are implemented so we can add draggable positioning.




Implementing drag-and-drop reordering using existing `sortOrder` on widgets. Adding `@dnd-kit` for accessible sorting and persisting order via the API.




Adding a shared helper to build update payloads and implementing the sortable dashboard grid.




Removing the optional `@dnd-kit/modifiers` import — it's not installed.




Here’s what was implemented.

### Behavior
- Widgets on the dashboard are **reorderable by dragging** the **⠿** handle to the left of **Edit** / **Remove** (8px move threshold so clicks don’t start a drag).
- Order is stored in the existing **`sortOrder`** field and persisted with **`PUT /api/widgets/{id}`** after each drop (only widgets whose index changed are updated).
- The list updates **optimistically** via the React Query cache; if the save fails, the dashboard query is refetched.
- While a widget is in **Edit** mode, dragging is **disabled** for that card so it doesn’t fight the form.

### Code
- New: `monitoring-dashboard-web/src/components/organisms/DashboardWidgetsSortable.tsx` — `@dnd-kit` sortable grid (`rectSortingStrategy` for the two-column layout).
- `DashboardDetailPage.tsx` — uses that component instead of a static grid.
- `widgetsApi.ts` — **`upsertBodyFromWidget()`** helper for reorder-only updates.
- Dependencies: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`.

`npm run build` completes successfully.

If you want **free placement** (pixel or grid x/y) instead of **list order** in a responsive grid, that would need new fields and API changes; say if you want to go that direction.

