import { Pill } from 'lucide-react';
import { Spinner } from '../components/Spinner.jsx';
import { useT } from '../i18n/index.js';

export function Splash({ labelKey = 'splash.opening' }) {
  const t = useT();
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-4">
      <div className="flex size-20 items-center justify-center rounded-3xl bg-primary text-primary-fg">
        <Pill className="size-10" aria-hidden="true" />
      </div>
      <Spinner label={t(labelKey)} />
    </main>
  );
}
