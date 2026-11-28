import { useEffect } from 'react';
import { Link } from 'react-router';
import { AlertTriangle, BellRing, ChevronRight, Clock, UserRound } from 'lucide-react';
import { TZ_DEFAULT } from '@ms/shared';
import { useUserDoc } from '../../hooks/useUserDoc.js';
import { useMedications } from '../../hooks/useMedications.js';
import { useAlerts } from '../../hooks/useAlerts.js';
import { isLowStock } from '../../lib/caregiver.js';
import { time12 } from '../../lib/time.js';
import { useT } from '../../i18n/index.js';
import { Spinner } from '../../components/Spinner.jsx';
import { useNow, usePatientDoses } from './usePatientToday.js';

/**
 * Live summary of one linked patient. Reports { unread, attention, name } to the dashboard.
 * @param {{ uid: string, onSummary: (uid: string, s: { unread: number, attention: boolean, name: string }) => void, hidden?: boolean }} props
 */
export function PatientCard({ uid, onSummary, hidden = false }) {
  const t = useT();
  const { data: patient, loading } = useUserDoc(uid);
  const tz = patient?.timezone ?? TZ_DEFAULT;
  const { now, today } = useNow(tz);
  const { data: doses } = usePatientDoses(uid, today, tz);
  const { data: meds } = useMedications(uid);
  const { data: alerts } = useAlerts(uid);

  const unread = alerts.filter((a) => !a.acknowledged).length;
  const low = meds.filter(isLowStock).length;
  const name = patient?.name ?? '';
  useEffect(() => {
    onSummary(uid, { unread, attention: unread > 0 || low > 0, name });
  }, [uid, unread, low, name, onSummary]);

  if (hidden) return null;
  if (loading) return <Spinner />;
  if (!patient) return null;

  const due = doses.filter((d) => d.scheduledAt <= now || d.status !== 'pending');
  const taken = doses.filter((d) => d.status === 'taken').length;
  const next = doses.find((d) => d.status === 'pending' && d.scheduledAt > now);

  return (
    <li>
      <Link
        to={`/c/patients/${uid}`}
        className={`flex flex-col gap-3 rounded-2xl border-2 bg-surface p-4 hover:bg-surface-2 ${unread ? 'border-danger' : 'border-border'}`}
      >
        <div className="flex items-center gap-3">
          <UserRound className="size-8 shrink-0 text-primary" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-xl font-bold">{name}</p>
            {patient.age ? <p className="text-sm text-muted">{t('cg.age', { n: patient.age })}</p> : null}
          </div>
          <ChevronRight className="size-6 text-muted" aria-hidden="true" />
        </div>
        <p className="text-lg font-semibold">{due.length ? t('cg.takenOf', { taken, total: due.length }) : t('cg.nothingDue')}</p>
        {next && (
          <p className="inline-flex items-center gap-2 text-muted">
            <Clock className="size-5" aria-hidden="true" />
            {t('cg.next', { brand: next.brandName, time: time12(next.scheduledAt, tz) })}
          </p>
        )}
        {(unread > 0 || low > 0) && (
          <div className="flex flex-wrap gap-2">
            {unread > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-danger-soft px-3 py-1 text-sm font-bold text-danger">
                <BellRing className="size-4" aria-hidden="true" />
                {t(unread === 1 ? 'cg.alert' : 'cg.alerts', { n: unread })}
              </span>
            )}
            {low > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-3 py-1 text-sm font-bold text-warning">
                <AlertTriangle className="size-4" aria-hidden="true" />
                {t('cg.lowStock', { n: low })}
              </span>
            )}
          </div>
        )}
      </Link>
    </li>
  );
}
