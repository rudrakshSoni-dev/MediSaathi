import { BellOff, BellRing, Clock, Volume2 } from 'lucide-react';
import { useDevice } from '../../store/device.js';
import { openReminderSettings, requestExactReminders } from '../../native/notifications.js';
import { turnOnReminders } from '../today/RemindersBanner.jsx';
import { useT } from '../../i18n/index.js';
import { Card } from '../../components/Card.jsx';
import { Button } from '../../components/Button.jsx';

/** Profile (phone, patient): reminder status + "Make sure reminders ring" (PLAN §8.2.8). */
export function RemindersCard() {
  const t = useT();
  const { supported, permission, exact } = useDevice((s) => s.reminders);
  const refresh = useDevice((s) => s.refreshReminders);
  if (!supported) return null;
  const on = permission === 'granted';

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-xl font-bold">{t('reminders.title')}</h2>
      <p className={`inline-flex items-center gap-2 font-semibold ${on ? 'text-success' : 'text-danger'}`}>
        {on ? <BellRing className="size-6" aria-hidden="true" /> : <BellOff className="size-6" aria-hidden="true" />}
        {t(on ? 'reminders.on' : 'reminders.off')}
      </p>
      {!on && (
        <Button size="lg" icon={BellRing} onClick={() => turnOnReminders().catch(() => {})}>
          {t('reminders.turnOn')}
        </Button>
      )}
      {on && !exact && (
        <div className="flex flex-col gap-2">
          <p className="inline-flex items-center gap-2 text-sm text-muted">
            <Clock className="size-4 shrink-0" aria-hidden="true" />
            {t('reminders.exactOff')}
          </p>
          <Button variant="secondary" icon={Clock} onClick={() => requestExactReminders().then(refresh, () => {})}>
            {t('reminders.exactFix')}
          </Button>
        </div>
      )}
      <div className="flex flex-col gap-2">
        <Button size="lg" block variant="secondary" icon={Volume2} onClick={() => openReminderSettings().catch(() => {})}>
          {t('reminders.ring')}
        </Button>
        <p className="text-sm text-muted">{t('reminders.ringHint')}</p>
      </div>
    </Card>
  );
}
