import { useT } from '../i18n/index.js';

/** Temporary screen for routes built in later sprints. @param {{ titleKey: string }} props */
export function Placeholder({ titleKey }) {
  const t = useT();
  return (
    <main className="mx-auto max-w-xl p-4">
      <h1 className="text-2xl font-bold">{t(titleKey)}</h1>
      <p className="mt-2 text-muted">{t('common.comingSoon')}</p>
    </main>
  );
}
