import { useId } from 'react';
import { useT } from '../i18n/index.js';

/** Accessible on/off switch with a text label (never colour alone). */
export function Toggle({ label, description, checked, onChange, disabled = false }) {
  const id = useId();
  const t = useT();
  return (
    <div className="flex min-h-14 items-center justify-between gap-4">
      <div>
        <p id={`${id}-l`} className="font-semibold">
          {label}
        </p>
        {description && (
          <p id={`${id}-d`} className="text-sm text-muted">
            {description}
          </p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-l`}
        aria-describedby={description ? `${id}-d` : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-12 w-24 shrink-0 items-center rounded-full border-2 px-1 transition ${checked ? 'border-primary bg-primary' : 'border-border bg-surface-2'}`}
      >
        <span
          aria-hidden="true"
          className={`size-9 rounded-full bg-surface shadow transition-transform ${checked ? 'translate-x-11' : ''}`}
        />
        <span className={`absolute text-sm font-bold ${checked ? 'left-3 text-primary-fg' : 'right-3 text-muted'}`}>
          {checked ? t('common.on') : t('common.off')}
        </span>
      </button>
    </div>
  );
}
