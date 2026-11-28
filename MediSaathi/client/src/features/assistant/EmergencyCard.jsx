import { Phone, Siren } from 'lucide-react';
import { useT } from '../../i18n/index.js';

/** Full-width emergency response (no LLM involved). */
export function EmergencyCard({ message }) {
  const t = useT();
  return (
    <section
      role="alert"
      className="flex flex-col gap-4 rounded-2xl border-2 border-danger bg-danger-soft p-5"
    >
      <h2 className="flex items-center gap-2 text-2xl font-bold text-danger">
        <Siren className="size-7" aria-hidden="true" />
        {t('assistant.emergencyTitle')}
      </h2>
      <p className="text-lg text-fg">{message}</p>
      <a
        href="tel:108"
        className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-danger px-5 text-lg font-bold text-white dark:text-bg"
      >
        <Phone className="size-6" aria-hidden="true" />
        {t('assistant.call108')}
      </a>
    </section>
  );
}
