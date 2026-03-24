import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`w-full rounded-xl border border-slate-800 bg-surface-card shadow-lg shadow-black/20 ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  action,
  subtitle,
}: {
  title: string;
  action?: ReactNode;
  subtitle?: ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-start justify-between gap-3 border-b border-slate-800/80 px-3 py-3 sm:px-4">
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-semibold text-slate-100">{title}</h3>
        {subtitle ? <div className="mt-1 break-words text-xs text-slate-500">{subtitle}</div> : null}
      </div>
      {action ? <div className="flex shrink-0 flex-wrap items-center justify-end gap-1">{action}</div> : null}
    </div>
  );
}

export function CardBody({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`px-3 py-3 sm:px-4 ${className}`}>{children}</div>;
}
