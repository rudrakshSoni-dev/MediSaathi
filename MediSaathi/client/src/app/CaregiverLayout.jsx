import { NavLink, Outlet } from 'react-router';
import { HeartHandshake, LayoutDashboard, Link2, UserRound } from 'lucide-react';
import { OfflineBanner } from '../components/OfflineBanner.jsx';
import { useT } from '../i18n/index.js';

const LINKS = [
  { to: '/c/dashboard', label: 'nav.dashboard', Icon: LayoutDashboard },
  { to: '/c/link', label: 'nav.link', Icon: Link2 },
  { to: '/c/profile', label: 'nav.profile', Icon: UserRound },
];

const linkCls = ({ isActive }) =>
  `flex min-h-12 items-center gap-3 rounded-xl px-3 font-semibold ${isActive ? 'bg-primary-soft text-fg' : 'text-muted hover:bg-surface-2'}`;

/** Caregiver shell: left sidebar on desktop, top bar below 768 px. */
export function CaregiverLayout() {
  const t = useT();
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="border-b border-border bg-surface md:min-h-dvh md:w-64 md:border-r md:border-b-0">
        <div className="flex items-center gap-2 px-4 py-3 md:py-5">
          <HeartHandshake className="size-7 text-primary" aria-hidden="true" />
          <span className="text-lg font-bold">{t('app.name')}</span>
          <span className="text-sm text-muted">{t('nav.caregiver')}</span>
        </div>
        <nav aria-label={t('common.main')} className="overflow-x-auto px-2 pb-2">
          <ul className="flex gap-1 md:flex-col">
            {LINKS.map(({ to, label, Icon }) => (
              <li key={to}>
                <NavLink to={to} className={linkCls}>
                  <Icon className="size-5 shrink-0" aria-hidden="true" />
                  <span className="whitespace-nowrap">{t(label)}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <div className="flex flex-1 flex-col">
        <OfflineBanner />
        <main className="mx-auto w-full max-w-5xl flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
