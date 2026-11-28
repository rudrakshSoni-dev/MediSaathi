import { useId } from 'react';

/**
 * Labelled input with hint and inline error.
 * @param {{ label: string, hint?: string, error?: string } & import('react').InputHTMLAttributes<HTMLInputElement>} props
 */
export function Field({ label, hint, error, className = '', id, ...rest }) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const describedBy = [hint && `${inputId}-hint`, error && `${inputId}-err`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`flex min-w-0 flex-col gap-1 ${className}`}>
      <label htmlFor={inputId} className="font-semibold">
        {label}
      </label>
      {hint && (
        <p id={`${inputId}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      <input
        id={inputId}
        aria-invalid={!!error || undefined}
        aria-describedby={describedBy}
        className={`min-h-12 w-full min-w-0 rounded-xl border-2 bg-surface px-3 text-lg text-fg placeholder:text-muted ${error ? 'border-danger' : 'border-border'}`}
        {...rest}
      />
      {error && (
        <p id={`${inputId}-err`} role="alert" className="text-sm font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
