import { forwardRef, type InputHTMLAttributes } from "react";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className = "", ...props }, ref) {
    return (
      <input
        ref={ref}
        className={`min-w-0 w-full rounded-lg border border-slate-700 bg-surface-muted px-3 py-2 text-sm text-slate-100 outline-none ring-accent/40 placeholder:text-slate-500 focus:border-accent focus:ring-2 ${className}`}
        {...props}
      />
    );
  }
);
