import { AlertTriangle, Check, Clock, SkipForward, Undo2, XCircle } from 'lucide-react';
import { UNDO_WINDOW_MINUTES } from '@ms/shared';
import { foodKey, time12 } from '../../lib/time.js';
import { useT } from '../../i18n/index.js';
import { PillDot } from '../../components/PillDot.jsx';
import { Button } from '../../components/Button.jsx';

function statusOf(dose, now, tz, t) {
  if (dose.status === 'taken') return { Icon: Check, text: t('dose.takenAt', { time: time12(dose.takenAt ?? now, tz) }), cls: 'text-success' };
  if (dose.status === 'skipped') return { Icon: SkipForward, text: t('dose.skipped'), cls: 'text-muted' };
  if (dose.status === 'missed') return { Icon: XCircle, text: t('dose.missed'), cls: 'text-danger' };
  const mins = (now - dose.scheduledAt) / 60000;
  if (mins > 30) return { Icon: AlertTriangle, text: t('dose.overdue'), cls: 'text-warning' };
  if (mins >= -15) return { Icon: Clock, text: t('dose.now'), cls: 'text-primary' };
  return { Icon: Clock, text: t('dose.upcoming'), cls: 'text-muted' };
}

/**
 * One dose: name, strength, food, time, status (icon + word), and Taken / Skip / Undo.
 * @param {{ dose: object, med?: object, now: Date, tz: string, readOnly?: boolean, onTaken?: Function, onSkip?: Function, onUndo?: Function }} props
 */
export function DoseCard({ dose, med, now, tz, readOnly = false, onTaken, onSkip, onUndo }) {
  const t = useT();
  const { Icon, text, cls } = statusOf(dose, now, tz, t);
  const actionable = !readOnly && (dose.status === 'pending' || dose.status === 'missed');
  const canUndo = !readOnly && dose.status === 'taken' && dose.takenAt && now - dose.takenAt < UNDO_WINDOW_MINUTES * 60000;
  const per = med?.dosePerIntake ?? 1;

  return (
    <article className={`rounded-2xl border-2 bg-surface p-4 ${dose.status === 'taken' ? 'border-success-soft' : 'border-border'}`}>
      <div className="flex items-start gap-3">
        <PillDot color={med?.color} className="mt-2 size-5" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <h3 className="text-xl font-bold">{dose.brandName}</h3>
            <span className="text-lg font-semibold">{time12(dose.scheduledAt, tz)}</span>
          </div>
          {med && (
            <p className="text-sm text-muted">{[med.strength, med.generics?.join(' + ')].filter(Boolean).join(' · ')}</p>
          )}
          <p className="mt-1">
            {t(per === 1 ? 'dose.tablet' : 'dose.tablets', { n: per })} · {t(foodKey(med?.mealRelation))}
          </p>
          <p className={`mt-1 inline-flex items-center gap-1 font-bold ${cls}`}>
            <Icon className="size-5" aria-hidden="true" />
            {text}
          </p>
        </div>
      </div>
      {actionable && (
        <div className="mt-3 grid grid-cols-[2fr_1fr] gap-2">
          <Button size="lg" icon={Check} onClick={() => onTaken(dose)} aria-label={t('dose.markAria', { brand: dose.brandName })}>
            {t('dose.taken')}
          </Button>
          <Button size="lg" variant="secondary" onClick={() => onSkip(dose)} aria-label={t('dose.skipAria', { brand: dose.brandName })}>
            {t('dose.skip')}
          </Button>
        </div>
      )}
      {canUndo && (
        <Button variant="ghost" icon={Undo2} className="mt-2" onClick={() => onUndo(dose)}>
          {t('dose.undo')}
        </Button>
      )}
    </article>
  );
}
