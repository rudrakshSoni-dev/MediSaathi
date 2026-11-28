import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { AlertTriangle, ArrowLeft, Pill } from 'lucide-react';
import { TZ_DEFAULT, localDayRange, slotOf } from '@ms/shared';
import { useSession } from '../../store/session.js';
import { useUserDoc } from '../../hooks/useUserDoc.js';
import { useMedications } from '../../hooks/useMedications.js';
import { useAlerts } from '../../hooks/useAlerts.js';
import { daysLeft, isLowStock } from '../../lib/caregiver.js';
import { foodKey, hhmmTo12, localHHmm } from '../../lib/time.js';
import { useT } from '../../i18n/index.js';
import { Segmented } from '../../components/Segmented.jsx';
import { Spinner } from '../../components/Spinner.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { Card } from '../../components/Card.jsx';
import { PillDot } from '../../components/PillDot.jsx';
import { DoseCard } from '../today/DoseCard.jsx';
import { AlertList } from './AlertList.jsx';
import { AdherenceBars } from '../history/AdherenceBars.jsx';
import { HealthRecordTab } from '../history/HealthRecordTab.jsx';
import { PastMedicines } from '../history/PastMedicines.jsx';
import { useNow, usePatientDoses } from './usePatientToday.js';

const SLOTS = ['morning', 'afternoon', 'evening', 'night'];

/** Caregiver view of one patient: Today (read-only), Medicines, History, Health record, Alerts. */
export function PatientDetailScreen() {
  const t = useT();
  const { uid } = useParams();
  const linked = useSession((s) => (s.profile?.patientIds ?? []).includes(uid));
  const { data: patient, loading, error } = useUserDoc(linked ? uid : undefined);
  const tz = patient?.timezone ?? TZ_DEFAULT;
  const { now, today } = useNow(tz);
  const { data: week } = usePatientDoses(linked ? uid : undefined, today, tz, 7);
  const { data: meds } = useMedications(linked ? uid : undefined);
  const { data: alerts } = useAlerts(linked ? uid : undefined);
  const [tab, setTab] = useState('today');

  const medById = useMemo(() => new Map(meds.map((m) => [m.id, m])), [meds]);
  const dayStart = useMemo(() => localDayRange(today, tz)[0], [today, tz]);
  const todayDoses = week.filter((d) => d.scheduledAt >= dayStart);
  const unread = alerts.filter((a) => !a.acknowledged).length;

  const back = (
    <Link
      to="/c/dashboard"
      className="inline-flex min-h-12 items-center gap-2 font-semibold text-primary"
    >
      <ArrowLeft className="size-5" aria-hidden="true" />
      {t('cg.back')}
    </Link>
  );
  if (!linked || error) {
    return (
      <div className="flex flex-col gap-4">
        {back}
        <EmptyState icon={AlertTriangle} title={t('cg.notLinked')} />
      </div>
    );
  }
  if (loading) return <Spinner />;

  return (
    <div className="flex flex-col gap-4">
      {back}
      <h1 className="text-3xl font-bold">{patient?.name}</h1>
      <Segmented
        label={t('cg.view')}
        value={tab}
        options={[
          { value: 'today', label: t('nav.today') },
          { value: 'meds', label: t('nav.meds') },
          { value: 'history', label: t('nav.history') },
          { value: 'record', label: t('cg.tabRecord') },
          {
            value: 'alerts',
            label: unread ? `${t('cg.tabAlerts')} (${unread})` : t('cg.tabAlerts'),
          },
        ]}
        onChange={setTab}
      />

      {tab === 'today' &&
        (todayDoses.length === 0 ? (
          <EmptyState icon={Pill} title={t('cg.noDosesToday')} />
        ) : (
          SLOTS.map((key) => {
            const list = todayDoses.filter((d) => slotOf(localHHmm(d.scheduledAt, tz)) === key);
            if (!list.length) return null;
            return (
              <section key={key} className="flex flex-col gap-3">
                <h2 className="text-lg font-bold text-muted">{t(`today.slot.${key}`)}</h2>
                {list.map((d) => (
                  <DoseCard
                    key={d.id}
                    dose={d}
                    med={medById.get(d.medId)}
                    now={now}
                    tz={tz}
                    readOnly
                  />
                ))}
              </section>
            );
          })
        ))}

      {tab === 'meds' &&
        (meds.length === 0 ? (
          <EmptyState icon={Pill} title={t('meds.emptyTitle')} />
        ) : (
          <ul className="flex flex-col gap-3">
            {meds.map((m) => {
              const days = daysLeft(m);
              return (
                <li key={m.id}>
                  <Card className="flex items-start gap-3">
                    <PillDot color={m.color} className="mt-2 size-5" />
                    <div className="flex-1">
                      <p className="text-xl font-bold">{m.brandName}</p>
                      <p className="text-sm text-muted">
                        {[m.strength, m.generics?.join(' + ')].filter(Boolean).join(' · ')}
                      </p>
                      <p className="mt-1">
                        {m.times.map(hhmmTo12).join(', ')} · {t(foodKey(m.mealRelation))}
                      </p>
                      <p className="text-muted">
                        {t('meds.left', { n: Math.max(0, m.stockCount ?? 0) })}
                        {days !== null &&
                          ` · ${days === 1 ? t('meds.day') : t('meds.days', { n: days })}`}
                      </p>
                      {isLowStock(m) && (
                        <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-warning-soft px-3 py-1 text-sm font-bold text-warning">
                          <AlertTriangle className="size-4" aria-hidden="true" />
                          {t('meds.low')}
                        </span>
                      )}
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        ))}

      {tab === 'history' && (
        <Card>
          <AdherenceBars doses={week} today={today} tz={tz} />
        </Card>
      )}

      {tab === 'record' && (
        <div className="flex flex-col gap-6">
          <HealthRecordTab uid={uid} tz={tz} readOnly />
          <PastMedicines uid={uid} />
        </div>
      )}

      {tab === 'alerts' && <AlertList patientUid={uid} alerts={alerts} tz={tz} />}
    </div>
  );
}
