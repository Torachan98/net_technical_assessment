import { Button } from "@/components/atoms/Button";
import { useAuth } from "@/hooks/useAuth";

function MenuIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

export function AppTopBar({
  title,
  subtitle,
  showMenuButton,
  onMenuClick,
}: {
  title: string;
  subtitle?: string;
  showMenuButton: boolean;
  onMenuClick: () => void;
}) {
  const { username, logout } = useAuth();
  return (
    <header className="flex min-h-14 min-w-0 shrink-0 flex-col gap-3 border-b border-slate-800 bg-surface/80 px-3 py-3 backdrop-blur sm:px-4 md:flex-row md:items-center md:justify-between md:gap-4 md:px-6 md:py-0">
      <div className="flex min-w-0 items-start gap-2 sm:gap-3">
        {showMenuButton ? (
          <Button
            type="button"
            variant="ghost"
            className="mt-0.5 shrink-0 px-2 py-2"
            aria-label="Open navigation menu"
            onClick={onMenuClick}
          >
            <MenuIcon />
          </Button>
        ) : null}
        <div className="min-w-0 flex-1">
          <h1 className="text-base font-semibold leading-snug text-slate-50">{title}</h1>
          {subtitle ? (
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500 sm:line-clamp-2">{subtitle}</p>
          ) : null}
        </div>
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3 md:shrink-0">
        <span className="min-w-0 max-w-full truncate text-xs text-slate-500">
          <span className="hidden min-[360px]:inline">Signed in as </span>
          <span className="text-slate-300">{username}</span>
        </span>
        <Button variant="ghost" className="shrink-0 px-2 py-1 text-xs" onClick={logout}>
          Log out
        </Button>
      </div>
    </header>
  );
}
