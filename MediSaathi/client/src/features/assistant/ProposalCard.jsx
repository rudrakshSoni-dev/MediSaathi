import { useState } from 'react';
import { BellRing, Check, HelpCircle, ShieldCheck, X } from 'lucide-react';
import { useT } from '../../i18n/index.js';
import { foodKey, hhmmTo12 } from '../../lib/time.js';
import { Card } from '../../components/Card.jsx';
import { Button } from '../../components/Button.jsx';
import { BigButton } from '../../components/BigButton.jsx';
import { SeverityBadge } from '../../components/SeverityBadge.jsx';
import { WhySheet } from './WhySheet.jsx';

const reasonsFor = (reasons, brand) =>
  reasons.filter(
    (r) =>
      r.item.toLowerCase().includes(brand.toLowerCase()) ||
      brand.toLowerCase().includes(r.item.toLowerCase()),
  );

/**
 * The agent's proposal, shown in full before anything is saved (PLAN §10.6).
 * @param {{ proposal: object, busy?: 'approve'|'reject'|null, onApprove: () => void, onReject: () => void }} props
 */
export function ProposalCard({ proposal: p, busy, onApprove, onReject }) {
  const t = useT();
  const [why, setWhy] = useState(null); // { title, reasons }
  const isSchedule = p.kind === 'schedule' && p.medications.length > 0;

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">
          {isSchedule ? t('assistant.planTitle') : t('assistant.answerTitle')}
        </h2>
        <p className="text-lg">{p.summary}</p>
        {p.answer && p.answer !== p.summary && (
          <p className="text-lg whitespace-pre-line">{p.answer}</p>
        )}
      </Card>

      {isSchedule && (
        <section className="flex flex-col gap-3">
          <h3 className="text-lg font-bold">{t('assistant.medicines')}</h3>
          {p.medications.map((m) => (
            <Card key={m.brand} className="flex flex-col gap-1">
              <p className="text-xl font-bold">{m.brand}</p>
              <p className="text-sm text-muted">
                {[m.strength, m.generics.join(' + ')].filter(Boolean).join(' · ')}
              </p>
              <p className="text-lg">
                {m.times.map(hhmmTo12).join(', ')} · {t(foodKey(m.mealRelation))}
              </p>
              <p className="text-muted">{t('assistant.perDose', { n: m.dosePerIntake })}</p>
              <div>
                <Button
                  variant="ghost"
                  icon={HelpCircle}
                  onClick={() =>
                    setWhy({ title: m.brand, reasons: reasonsFor(p.reasons, m.brand) })
                  }
                  aria-label={t('assistant.whyAria', { item: m.brand })}
                >
                  {t('assistant.why')}
                </Button>
              </div>
            </Card>
          ))}
          <p className="inline-flex items-center gap-2 font-semibold">
            <BellRing className="size-5 text-primary" aria-hidden="true" />
            {p.reminders.description || t('assistant.reminders', { n: p.reminders.count })}
          </p>
        </section>
      )}

      {p.warnings.length > 0 && (
        <section className="flex flex-col gap-3">
          <h3 className="text-lg font-bold">{t('assistant.warnings')}</h3>
          {p.warnings.map((w, i) => (
            <div key={i} className="rounded-xl border-2 border-border bg-surface p-3">
              <SeverityBadge severity={w.severity} />
              <p className="mt-2">{w.text}</p>
              <p className="mt-1 text-sm text-muted">{t('ix.source', { name: w.source })}</p>
            </div>
          ))}
        </section>
      )}

      {p.precautions.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="text-lg font-bold">{t('assistant.precautions')}</h3>
          <ul className="flex flex-col gap-2">
            {p.precautions.map((s, i) => (
              <li key={i} className="flex items-start gap-2">
                <ShieldCheck className="mt-1 size-5 shrink-0 text-primary" aria-hidden="true" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {isSchedule ? (
        <div className="flex flex-col gap-3">
          <BigButton
            icon={Check}
            loading={busy === 'approve'}
            disabled={!!busy}
            onClick={onApprove}
          >
            {t('assistant.approve')}
          </BigButton>
          <Button
            size="lg"
            variant="secondary"
            icon={X}
            loading={busy === 'reject'}
            disabled={!!busy}
            onClick={onReject}
          >
            {t('assistant.reject')}
          </Button>
        </div>
      ) : (
        <Button size="lg" variant="secondary" onClick={onReject} disabled={!!busy}>
          {t('assistant.done')}
        </Button>
      )}

      <WhySheet
        open={!!why}
        title={why?.title ?? ''}
        reasons={why?.reasons ?? []}
        onClose={() => setWhy(null)}
      />
    </div>
  );
}
