import { Pill } from 'lucide-react';
import { useT } from '../../i18n/index.js';

/** Centered card layout for login/signup. */
export function AuthShell({ title, subtitle, children }) {
  const t = useT();
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 p-4">
      <div className="flex items-center gap-3">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-fg">
          <Pill className="size-8" aria-hidden="true" />
        </div>
        <div>
          <p className="text-lg font-bold">{t('app.name')}</p>
          <p className="text-sm text-muted">{t('app.tagline')}</p>
        </div>
      </div>
      <div>
        <h1 className="text-3xl font-bold">{title}</h1>
        {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
      </div>
      {children}
    </main>
  );
}
