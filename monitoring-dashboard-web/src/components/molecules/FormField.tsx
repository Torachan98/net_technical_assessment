import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from "react";

export function FormField({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  const autoId = useId();
  const inputId = isValidElement(children)
    ? ((children.props as { id?: string }).id ?? autoId)
    : undefined;

  const control = isValidElement(children)
    ? cloneElement(children as ReactElement<{ id?: string }>, { id: inputId })
    : children;

  return (
    <div className="block space-y-1.5">
      <label htmlFor={inputId} className="block">
        <span className="text-xs font-medium text-slate-400">{label}</span>
      </label>
      {control}
      {error ? <p className="text-xs text-red-400">{error}</p> : null}
    </div>
  );
}
