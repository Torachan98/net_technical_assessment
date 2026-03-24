import type { ReactNode } from "react";

export function AuthLayoutTemplate({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen min-w-0 items-center justify-center bg-surface px-3 py-6 sm:px-4">
      <div className="w-full min-w-0 max-w-md">{children}</div>
    </div>
  );
}
