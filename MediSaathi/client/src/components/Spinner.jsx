import { Loader2 } from 'lucide-react';
import { useT } from '../i18n/index.js';

/** Spinner with a reassuring label. */
export function Spinner({ label, className = '' }) {
  const t = useT();
  return (
    <div role="status" aria-live="polite" className={`flex items-center gap-3 text-muted ${className}`}>
      <Loader2 className="size-6 animate-spin" aria-hidden="true" />
      <span>{label ?? t('common.loading')}</span>
    </div>
  );
}
