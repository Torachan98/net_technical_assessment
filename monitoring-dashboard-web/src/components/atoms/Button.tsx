import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const variants: Record<Variant, string> = {
  primary:
    "bg-accent text-white hover:bg-accent-dim disabled:opacity-50 shadow-sm shadow-blue-900/30",
  secondary:
    "bg-surface-muted border border-slate-700 text-slate-100 hover:bg-slate-800 disabled:opacity-50",
  ghost: "text-slate-300 hover:bg-slate-800/80 disabled:opacity-50",
  danger: "bg-red-600/90 text-white hover:bg-red-600 disabled:opacity-50",
};

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-medium transition ${variants[variant]} ${className}`}
      {...rest}
    />
  );
}
