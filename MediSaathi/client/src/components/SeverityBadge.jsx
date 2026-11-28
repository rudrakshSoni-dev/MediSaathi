import { AlertOctagon, AlertTriangle, Info } from 'lucide-react';
import { useT } from '../i18n/index.js';

const MAP = {
  major: { Icon: AlertOctagon, cls: 'bg-danger-soft text-danger border-danger' },
  moderate: { Icon: AlertTriangle, cls: 'bg-warning-soft text-warning border-warning' },
  minor: { Icon: Info, cls: 'bg-surface-2 text-muted border-border' },
  unknown: { Icon: Info, cls: 'bg-surface-2 text-muted border-border' },
};

/** Severity: icon + word + colour (never colour alone). */
export function SeverityBadge({ severity }) {
  const t = useT();
  const key = MAP[severity] ? severity : 'unknown';
  const { Icon, cls } = MAP[key];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-sm font-bold ${cls}`}>
      <Icon className="size-4" aria-hidden="true" />
      {t(`severity.${key}`)}
    </span>
  );
}
