import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { CloudOff, Mic, Plus, Sun } from 'lucide-react';
import { TZ_DEFAULT, localDateStr, localDayRange, slotOf } from '@ms/shared';
import { useSession } from '../../store/session.js';
import { useUi } from '../../store/ui.js';
import { useMedications } from '../../hooks/useMedications.js';
import { useDoseEvents } from '../../hooks/useDoseEvents.js';
import { markDose, skipDose, undoDose } from '../../lib/meds.js';
import { greetingKey, localHHmm, longDate } from '../../lib/time.js';
import { useT } from '../../i18n/index.js';
import { Spinner } from '../../components/Spinner.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { Button } from '../../components/Button.jsx';
import { ProgressRing } from './ProgressRing.jsx';
import { DoseCard } from './DoseCard.jsx';
import { SkipSheet } from './SkipSheet.jsx';
import { RemindersBanner } from './RemindersBanner.jsx';

const SLOTS = ['morning', 'afternoon', 'evening', 'night'];

/** Patient home: today's doses grouped by part of day. */
export function TodayScreen() {
  const navigate = useNavigate();
  const t = useT();
  const language = useUi((s) => s.language);
  const user = useSession((s) => s.user);
  const profile = useSession((s) => s.profile);
  const toast = useUi((s) => s.toast);
  const tz = profile.timezone ?? TZ_DEFAULT;

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);
  const today = localDateStr(now, tz);
  const [from, to] = useMemo(() => localDayRange(today, tz), [today, tz]);

  const { data: meds, loading: medsLoading } = useMedications(user.uid);
  const { data: doses, loading, fromCache } = useDoseEvents(user.uid, { from, to });
  const medById = useMemo(() => new Map(meds.map((m) => [m.id, m])), [meds]);
  const [skipping, setSkipping] = useState(null);

  const due = doses.filter((d) => d.scheduledAt <= now || d.status !== 'pending');
  const taken = doses.filter((d) => d.status === 'taken').length;
  const groups = SLOTS.map((key) => [t(`today.slot.${key}`), doses.filter((d) => slotOf(localHHmm(d.scheduledAt, tz)) === key)]).filter(
    ([, list]) => list.length
  );

  const fail = () => toast(t('errors.save'), 'error');
  function onTaken(dose) {
    const med = medById.get(dose.medId);
    const { refill, done } = markDose(user.uid, dose, med);
    done.catch(fail);
    toast(t('today.takenToast', { brand: dose.brandName }), 'success');
    if (refill) toast(t('today.refillToast', { brand: med.brandName }), 'info');
  }
  function onUndo(dose) {
    undoDose(user.uid, dose, medById.get(dose.medId)).catch(fail);
  }
  function onSkip(reason) {
    skipDose(user.uid, skipping, reason).catch(fail);
    setSkipping(null);
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-3">
        <div>
          <p className="text-muted">{longDate(now, tz, language)}</p>
          <h1 className="text-3xl font-bold">{t('today.greeting', { greet: t(greetingKey(now, tz)), name: profile.name?.split(' ')[0] ?? '' })}</h1>
        </div>
        {due.length > 0 && <ProgressRing done={taken} total={due.length} />}
        {fromCache && (
          <p className="inline-flex items-center gap-2 text-sm text-muted">
            <CloudOff className="size-4" aria-hidden="true" />
            {t('common.savedData')}
          </p>
        )}
      </header>

      <RemindersBanner />

      {loading || medsLoading ? (
        <Spinner label={t('today.loading')} />
      ) : meds.length === 0 ? (
        <EmptyState
          icon={Mic}
          title={t('today.emptyTitle')}
          text={t('today.emptyText')}
          action={
            <Button icon={Plus} size="lg" onClick={() => navigate('/p/meds/new')}>
              {t('today.add')}
            </Button>
          }
        />
      ) : doses.length === 0 ? (
        <EmptyState icon={Sun} title={t('today.doneTitle')} text={t('today.doneText')} />
      ) : (
        groups.map(([label, list]) => (
          <section key={label} className="flex flex-col gap-3">
            <h2 className="text-lg font-bold text-muted">{label}</h2>
            {list.map((d) => (
              <DoseCard key={d.id} dose={d} med={medById.get(d.medId)} now={now} tz={tz} onTaken={onTaken} onSkip={setSkipping} onUndo={onUndo} />
            ))}
          </section>
        ))
      )}

      <SkipSheet dose={skipping} onPick={onSkip} onClose={() => setSkipping(null)} />
    </div>
  );
}
