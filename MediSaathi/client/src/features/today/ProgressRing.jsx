import { useT } from '../../i18n/index.js';

/** Taken ÷ due-so-far ring with a text label. */
export function ProgressRing({ done, total }) {
  const t = useT();
  const pct = total ? done / total : 0;
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-3" role="img" aria-label={t('ring.label', { done, total })}>
      <svg viewBox="0 0 64 64" className="size-16 -rotate-90" aria-hidden="true">
        <circle cx="32" cy="32" r={r} fill="none" strokeWidth="8" style={{ stroke: 'var(--ms-surface-2)' }} />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ stroke: 'var(--ms-success)', transition: 'stroke-dashoffset .4s' }}
        />
      </svg>
      <div>
        <p className="text-2xl font-bold">{t('ring.count', { done, total })}</p>
        <p className="text-sm text-muted">{t('ring.sub')}</p>
      </div>
    </div>
  );
}
