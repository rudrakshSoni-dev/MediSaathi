import { Archive } from 'lucide-react';
import { useUi } from '../../store/ui.js';
import { useT } from '../../i18n/index.js';
import { useMedications } from '../../hooks/useMedications.js';
import { shortDate } from '../../lib/time.js';
import { Card } from '../../components/Card.jsx';
import { PillDot } from '../../components/PillDot.jsx';

/**
 * Stopped medicines (active: false) with start/stop dates, newest stop first. Read-only.
 * @param {{ uid: string }} props
 */
export function PastMedicines({ uid }) {
  const t = useT();
  const language = useUi((s) => s.language);
  const { data, loading } = useMedications(uid, false);
  const meds = [...data].sort((a, b) => (b.endDate ?? '').localeCompare(a.endDate ?? ''));

  return (
    <section className="flex flex-col gap-3">
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <Archive className="size-5" aria-hidden="true" />
        {t('past.title')}
      </h2>
      {!loading && meds.length === 0 ? (
        <p className="text-muted">{t('past.empty')}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {meds.map((m) => (
            <li key={m.id}>
              <Card className="flex items-start gap-3">
                <PillDot color={m.color} className="mt-2 size-5" />
                <div className="flex-1">
                  <p className="text-lg font-bold">{m.brandName}</p>
                  <p className="text-sm text-muted">
                    {[m.strength, m.generics?.join(' + ')].filter(Boolean).join(' · ')}
                  </p>
                  <p className="mt-1">
                    {m.endDate
                      ? t('past.dates', {
                          start: shortDate(m.startDate, language),
                          end: shortDate(m.endDate, language),
                        })
                      : t('past.started', { start: shortDate(m.startDate, language) })}
                  </p>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
