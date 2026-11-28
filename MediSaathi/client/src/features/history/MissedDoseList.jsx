import { useState } from 'react';
import { SkipForward, XCircle } from 'lucide-react';
import { useUi } from '../../store/ui.js';
import { useT } from '../../i18n/index.js';
import { longDate, time12 } from '../../lib/time.js';
import { FilterChips } from '../../components/FilterChips.jsx';

const SKIP_KEYS = { unwell: 'skip.unwell', out_of_stock: 'skip.out', other: 'skip.other' };

/**
 * Missed and skipped doses (newest first) with All / Missed / Skipped chips.
 * @param {{ doses: object[], tz: string }} props
 */
export function MissedDoseList({ doses, tz }) {
  const t = useT();
  const language = useUi((s) => s.language);
  const [filter, setFilter] = useState('all');
  const list = doses
    .filter((d) =>
      filter === 'all' ? d.status === 'missed' || d.status === 'skipped' : d.status === filter,
    )
    .sort((a, b) => b.scheduledAt - a.scheduledAt);

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-bold">{t('history.missedList')}</h2>
      <FilterChips
        label={t('record.filter')}
        value={filter}
        options={[
          { value: 'all', label: t('history.filterAll') },
          { value: 'missed', label: t('history.missed'), icon: XCircle },
          { value: 'skipped', label: t('history.skipped'), icon: SkipForward },
        ]}
        onChange={setFilter}
      />
      {list.length === 0 ? (
        <p className="text-muted">{t('history.noMissed')}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border rounded-2xl border border-border bg-surface">
          {list.map((d) => {
            const missed = d.status === 'missed';
            const Icon = missed ? XCircle : SkipForward;
            return (
              <li key={d.id} className="flex items-start gap-3 p-4">
                <Icon
                  className={`mt-1 size-6 shrink-0 ${missed ? 'text-danger' : 'text-muted'}`}
                  aria-hidden="true"
                />
                <div className="flex-1">
                  <p className="text-lg font-bold">{d.brandName}</p>
                  <p className="text-muted">
                    {longDate(d.scheduledAt, tz, language)} · {time12(d.scheduledAt, tz)}
                  </p>
                  <p className="font-semibold">
                    {missed ? t('history.missed') : t('history.skipped')}
                    {!missed &&
                      d.skipReason &&
                      SKIP_KEYS[d.skipReason] &&
                      ` · ${t(SKIP_KEYS[d.skipReason])}`}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
