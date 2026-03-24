# Button actions dropdown in UI
_Exported on 3/23/2026 at 18:27:55 GMT+7 from Cursor (2.6.19)_

---

**User**

In UI, I want to move button rename and remove into an button three dots. Will show when hover and select it in dashboards

---

**Cursor**


Exploring the dashboard UI to locate rename/remove controls and implement a three-dots menu that appears on hover and when selected.




Implementing a kebab (⋯) menu on dashboard list cards: show the trigger on card hover, when the card has focus-within, or while the menu is open. Adding click-outside and Escape handling.




Here’s what changed on the **Dashboards** list (`DashboardListPage.tsx`):

### Behavior
- **Rename** and **Delete** live in a **vertical three-dots** control (top-right of each card).
- The dots **stay hidden** until:
  - you **hover** the card, or  
  - something inside the card is **focused** (e.g. tab to the title link or the menu button), or  
  - the **menu is open** (so it doesn’t disappear while you’re using it).
- **Open** stays a normal link under the title row.
- **Escape** or **click outside** closes the menu; choosing an action closes it as well.

### Implementation notes
- The card uses Tailwind `group` + `group-hover` / `group-focus-within` so hover and keyboard focus both reveal the trigger.
- `menuOpenId` + refs handle outside-click and keep the trigger visible while the dropdown is open.

Build (`npm run build`) completes successfully. If you want the same pattern on **widgets** (Edit / Remove) on a dashboard detail page, say so and we can mirror it there.

---

**User**

three dot should always visible. Not only visible when hover items in dashboard. Make sure test has updated

---

**Cursor**


Making the three-dot control always visible and adding a `DashboardListPage` test that asserts visibility without hovering.




Here’s what changed:

### UI (`DashboardListPage.tsx`)
- Removed the hover-only visibility: no more `opacity-0` / `group-hover` / `group-focus-within` on the menu wrapper.
- The kebab container is now `className="relative shrink-0"` so the **⋯** control is always shown.
- Dropped the unused `group` class from the card.

### Tests (`DashboardListPage.test.tsx`, new)
- **`shows dashboard actions menu without hovering`** — loads one dashboard, finds **Dashboard actions** with `findByRole`, asserts **`toBeVisible()`** (no pointer hover).
- **`opens actions menu with Rename and Delete`** — click opens the menu items.
- **`closes menu on Escape`** — Escape closes the dropdown.

All **52** Vitest tests pass, including these three.

