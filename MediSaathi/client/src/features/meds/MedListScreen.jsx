import { useState } from 'react';
import { useNavigate } from 'react-router';
import { AlertTriangle, Pill, Plus, Trash2 } from 'lucide-react';
import { useSession } from '../../store/session.js';
import { useUi } from '../../store/ui.js';
import { requireUnlock } from '../../store/device.js';
import { useMedications } from '../../hooks/useMedications.js';
import { deleteMedication } from '../../lib/meds.js';
import { foodKey, hhmmTo12 } from '../../lib/time.js';
import { useT } from '../../i18n/index.js';
import { Card } from '../../components/Card.jsx';
import { PillDot } from '../../components/PillDot.jsx';
import { Spinner } from '../../components/Spinner.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { BigButton } from '../../components/BigButton.jsx';
import { Button } from '../../components/Button.jsx';
import { Sheet } from '../../components/Sheet.jsx';

function daysLeft(m) {
  const perDay = (m.dosePerIntake ?? 1) * (m.times?.length ?? 1);
  return perDay > 0 ? Math.floor(Math.max(0, m.stockCount) / perDay) : null;
}

export function MedListScreen() {
  const navigate = useNavigate();
  const t = useT();
  const user = useSession((s) => s.user);
  const tz = useSession((s) => s.profile?.timezone);
  const toast = useUi((s) => s.toast);
  const { data: meds, loading } = useMedications(user.uid);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  async function confirmDelete() {
    if (!(await requireUnlock('bio.reasonDelete'))) {
      toast(t('bio.notConfirmed'), 'info');
      return;
    }
    setBusy(true);
    try {
      await deleteMedication(user.uid, toDelete.id, tz);
      toast(t('meds.removed', { brand: toDelete.brandName }), 'success');
    } catch {
      toast(t('meds.removeErr'), 'error');
    }
    setBusy(false);
    setToDelete(null);
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold">{t('meds.title')}</h1>
      <BigButton icon={Plus} onClick={() => navigate('/p/meds/new')}>
        {t('meds.add')}
      </BigButton>

      {loading ? (
        <Spinner label={t('meds.loading')} />
      ) : meds.length === 0 ? (
        <EmptyState icon={Pill} title={t('meds.emptyTitle')} text={t('meds.emptyText')} />
      ) : (
        <ul className="flex flex-col gap-3">
          {meds.map((m) => {
            const low = m.stockCount <= m.refillThreshold;
            const days = daysLeft(m);
            return (
              <li key={m.id}>
                <Card className="flex flex-col gap-2">
                  <div className="flex items-start gap-3">
                    <PillDot color={m.color} className="mt-2 size-5" />
                    <div className="flex-1">
                      <p className="text-xl font-bold">{m.brandName}</p>
                      <p className="text-sm text-muted">{[m.strength, m.generics.join(' + ')].filter(Boolean).join(' · ')}</p>
                      <p className="mt-1">
                        {m.times.map(hhmmTo12).join(', ')} · {t(foodKey(m.mealRelation))}
                      </p>
                      <p className="text-muted">
                        {t('meds.left', { n: Math.max(0, m.stockCount) })}
                        {days !== null && ` · ${days === 1 ? t('meds.day') : t('meds.days', { n: days })}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {low ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-3 py-1 text-sm font-bold text-warning">
                        <AlertTriangle className="size-4" aria-hidden="true" />
                        {t('meds.low')}
                      </span>
                    ) : (
                      <span />
                    )}
                    <Button variant="ghost" icon={Trash2} onClick={() => setToDelete(m)} aria-label={t('meds.removeAria', { brand: m.brandName })}>
                      {t('meds.remove')}
                    </Button>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <Sheet open={!!toDelete} onClose={() => setToDelete(null)} title={t('meds.removeTitle', { brand: toDelete?.brandName ?? '' })}>
        <p className="mb-4 text-muted">{t('meds.removeText')}</p>
        <div className="flex flex-col gap-3">
          <Button size="lg" variant="danger" icon={Trash2} loading={busy} onClick={confirmDelete}>
            {t('meds.removeYes')}
          </Button>
          <Button size="lg" variant="secondary" onClick={() => setToDelete(null)}>
            {t('common.cancel')}
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
