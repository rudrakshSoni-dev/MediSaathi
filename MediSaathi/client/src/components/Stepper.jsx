import { Minus, Plus } from 'lucide-react';
import { useT } from '../i18n/index.js';

/** Number stepper with big − / + buttons. */
export function Stepper({ label, value, onChange, min = 0, max = 999, step = 1, suffix = '' }) {
  const t = useT();
  const clamp = (v) => Math.min(max, Math.max(min, v));
  return (
    <div className="flex flex-col gap-1">
      <span className="font-semibold">{label}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={t('stepper.less', { label })}
          onClick={() => onChange(clamp(value - step))}
          disabled={value <= min}
          className="flex size-12 items-center justify-center rounded-xl border-2 border-border bg-surface disabled:opacity-40"
        >
          <Minus className="size-5" aria-hidden="true" />
        </button>
        <input
          type="number"
          inputMode="decimal"
          aria-label={label}
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => onChange(clamp(Number(e.target.value) || 0))}
          className="min-h-12 w-20 rounded-xl border-2 border-border bg-surface text-center text-lg font-bold text-fg"
        />
        <button
          type="button"
          aria-label={t('stepper.more', { label })}
          onClick={() => onChange(clamp(value + step))}
          disabled={value >= max}
          className="flex size-12 items-center justify-center rounded-xl border-2 border-border bg-surface disabled:opacity-40"
        >
          <Plus className="size-5" aria-hidden="true" />
        </button>
        {suffix && <span className="text-muted">{suffix}</span>}
      </div>
    </div>
  );
}
