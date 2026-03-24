import type { ReactNode } from "react";

type Tone = "neutral" | "ok" | "warn" | "bad";

const tones: Record<Tone, string> = {
  neutral: "bg-slate-700 text-slate-200",
  ok: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30",
  warn: "bg-amber-500/15 text-amber-200 ring-1 ring-amber-500/30",
  bad: "bg-red-500/15 text-red-200 ring-1 ring-red-500/30",
};

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}
