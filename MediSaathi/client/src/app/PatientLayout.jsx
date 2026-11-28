import { NavLink, Outlet } from 'react-router';
import { BarChart3, CalendarCheck, Mic, Pill, UserRound } from 'lucide-react';
import { OfflineBanner } from '../components/OfflineBanner.jsx';
import { useT } from '../i18n/index.js';
import { useKeyboardOpen } from '../hooks/useKeyboardOpen.js';
import { useReminderSync } from '../hooks/useReminderSync.js';
import { useSession } from '../store/session.js';

const TABS = [
  { to: '/p/today', label: 'nav.today', Icon: CalendarCheck },
  { to: '/p/meds', label: 'nav.meds', Icon: Pill },
  { to: '/p/assistant', label: 'nav.assistant', Icon: Mic, big: true },
  { to: '/p/history', label: 'nav.history', Icon: BarChart3 },
  { to: '/p/profile', label: 'nav.profile', Icon: UserRound },
];

/** Patient shell: content + bottom tabs with a big centre Assistant button. */
export function PatientLayout() {
  const t = useT();
  const keyboardOpen = useKeyboardOpen();
  const uid = useSession((s) => s.user.uid);
  useReminderSync(uid);
  return (
    <div className="flex min-h-dvh flex-col">
      <OfflineBanner />
      <main className="mx-auto w-full max-w-xl flex-1 px-4 pt-4 pb-32">
        <Outlet />
      </main>
      <nav aria-label={t('common.main')} hidden={keyboardOpen} className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface">
        {/* Tabs are sized by their labels (flex basis auto) rather than equal fifths, so
            long labels like "Medicines" still fit at a 1.5× system font; if even that
            overflows, labels shrink and truncate instead of running into each other. */}
        <ul className="mx-auto flex max-w-xl gap-1 px-1">
          {TABS.map(({ to, label, Icon, big }) => (
            <li key={to} className="flex min-w-0 flex-[1_1_auto] justify-center">
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `relative flex min-h-16 w-full min-w-12 flex-col items-center justify-end gap-0.5 pt-1.5 text-[0.7rem] leading-tight font-semibold ${isActive ? 'text-primary' : 'text-muted'}`
                }
              >
                {({ isActive }) => (
                  <>
                    {big ? (
                      <>
                        <span
                          className={`absolute -top-7 left-1/2 flex size-16 -translate-x-1/2 items-center justify-center rounded-full border-4 border-bg bg-primary text-primary-fg shadow-lg ${isActive ? '' : 'opacity-90'}`}
                        >
                          <Icon className="size-8" aria-hidden="true" />
                        </span>
                        <span aria-hidden="true" className="h-6" />
                      </>
                    ) : (
                      <Icon className="size-6 shrink-0" aria-hidden="true" />
                    )}
                    <span className="max-w-full truncate px-0.5">{t(label)}</span>
                    <span aria-hidden="true" className={`h-1 w-6 shrink-0 rounded-full ${isActive && !big ? 'bg-primary' : ''}`} />
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
