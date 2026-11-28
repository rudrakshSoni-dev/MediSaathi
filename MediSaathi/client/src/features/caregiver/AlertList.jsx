import { AlertTriangle, Check, CheckCheck, Package, ShieldAlert, XCircle } from 'lucide-react';
import { useSession } from '../../store/session.js';
import { useUi } from '../../store/ui.js';
import { acknowledgeAlert, alertText } from '../../lib/caregiver.js';
import { longDate, time12 } from '../../lib/time.js';
import { useT } from '../../i18n/index.js';
import { Button } from '../../components/Button.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';

const TYPE = {
  missed: { Icon: XCircle, cls: 'text-danger', key: 'alert.type.missed' },
  refill: { Icon: Package, cls: 'text-warning', key: 'alert.type.refill' },
  interaction: { Icon: ShieldAlert, cls: 'text-warning', key: 'alert.type.interaction' },
};

/**
 * Alerts newest first, each with Acknowledge.
 * @param {{ patientUid: string, alerts: object[], tz: string }} props
 */
export function AlertList({ patientUid, alerts, tz }) {
  const t = useT();
  const me = useSession((s) => s.user.uid);
  const language = useUi((s) => s.language);
  const toast = useUi((s) => s.toast);

  if (!alerts.length) return <EmptyState icon={CheckCheck} title={t('alert.emptyTitle')} text={t('alert.emptyText')} />;

  const ack = (a) => acknowledgeAlert(patientUid, a.id, me).catch(() => toast(t('errors.save'), 'error'));

  return (
    <ul className="flex flex-col gap-3">
      {alerts.map((a) => {
        const { Icon, cls, key } = TYPE[a.type] ?? { Icon: AlertTriangle, cls: 'text-warning', key: 'alert.type.other' };
        return (
          <li key={a.id} className={`rounded-2xl border-2 bg-surface p-4 ${a.acknowledged ? 'border-border' : 'border-danger'}`}>
            <div className="flex items-start gap-3">
              <Icon className={`mt-1 size-6 shrink-0 ${cls}`} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className={`font-bold ${cls}`}>{t(key)}</p>
                <p className="text-lg">{alertText(a, t, tz)}</p>
                {a.createdAt && (
                  <p className="text-sm text-muted">
                    {longDate(a.createdAt, tz, language)} · {time12(a.createdAt, tz)}
                  </p>
                )}
              </div>
            </div>
            {a.acknowledged ? (
              <p className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-muted">
                <Check className="size-4" aria-hidden="true" />
                {t('alert.acked')}
              </p>
            ) : (
              <Button className="mt-3" icon={Check} onClick={() => ack(a)}>
                {t('alert.ack')}
              </Button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
