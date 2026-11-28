import { BellOff, Volume2 } from 'lucide-react';
import { useDevice } from '../../store/device.js';
import { openReminderSettings, requestReminderPermission } from '../../native/notifications.js';
import { useT } from '../../i18n/index.js';
import { Button } from '../../components/Button.jsx';

/** Turn reminders on: ask first; if Android already said no, open the app's notification settings. */
export async function turnOnReminders() {
  const status = await requestReminderPermission();
  if (status.permission !== 'granted') await openReminderSettings();
  await useDevice.getState().refreshReminders();
}

/** Today: shown on the phone only while notifications are blocked (PLAN §8.2.1, §8.2.8). */
export function RemindersBanner() {
  const t = useT();
  const { supported, permission } = useDevice((s) => s.reminders);
  if (!supported || permission === 'granted') return null;
  return (
    <div role="alert" className="flex flex-col gap-3 rounded-2xl border-2 border-danger bg-danger-soft p-4">
      <button type="button" onClick={turnOnReminders} className="flex min-h-12 items-center gap-3 text-left font-bold">
        <BellOff className="size-7 shrink-0 text-danger" aria-hidden="true" />
        <span>{t('reminders.offBanner')}</span>
      </button>
      <Button variant="secondary" icon={Volume2} onClick={() => openReminderSettings().catch(() => {})}>
        {t('reminders.ring')}
      </Button>
    </div>
  );
}
