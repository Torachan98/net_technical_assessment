import { NavLink } from "react-router-dom";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex min-w-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? "bg-accent/15 text-accent" : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
  }`;

export function AppSidebar({
  isMobileLayout,
  mobileOpen,
  onNavigate,
}: {
  isMobileLayout: boolean;
  mobileOpen: boolean;
  onNavigate: () => void;
}) {
  const mobileShell =
    "fixed inset-y-0 left-0 z-50 flex w-[min(100vw,14rem)] max-w-[85vw] shrink-0 flex-col border-r border-slate-800 bg-surface-muted/60 shadow-xl transition-transform duration-200 ease-out";

  return (
    <aside
      className={
        isMobileLayout
          ? `${mobileShell} ${mobileOpen ? "translate-x-0" : "-translate-x-full"} ${
              mobileOpen ? "pointer-events-auto" : "pointer-events-none"
            }`
          : "relative flex w-56 shrink-0 flex-col border-r border-slate-800 bg-surface-muted/60"
      }
      aria-hidden={isMobileLayout ? !mobileOpen : undefined}
    >
      <div className="border-b border-slate-800 px-3 py-3 sm:px-4 sm:py-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">FlexMonitor</div>
        <div className="mt-1 truncate text-sm font-semibold text-slate-100">Dashboards</div>
      </div>
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-2 sm:p-3">
        <NavLink to="/app/dashboards" className={linkClass} onClick={onNavigate} end>
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
          <span className="truncate">All dashboards</span>
        </NavLink>
        <NavLink to="/app/data-sources" className={linkClass} onClick={onNavigate}>
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
          <span className="truncate">Data sources</span>
        </NavLink>
      </nav>
    </aside>
  );
}
