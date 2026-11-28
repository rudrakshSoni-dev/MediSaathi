import { ExternalLink } from 'lucide-react';
import { Sheet } from '../../components/Sheet.jsx';
import { SeverityBadge } from '../../components/SeverityBadge.jsx';
import { BigButton } from '../../components/BigButton.jsx';
import { useT } from '../../i18n/index.js';

/** Non-blocking warning sheet after saving a medicine. */
export function InteractionSheet({ warnings, onClose }) {
  const t = useT();
  return (
    <Sheet open={warnings.length > 0} onClose={onClose} title={t('ix.title')}>
      <p className="mb-4 text-muted">{t('ix.intro')}</p>
      <ul className="mb-4 flex flex-col gap-3">
        {warnings.map((w) => (
          <li key={w.id} className="rounded-xl border-2 border-border p-3">
            <SeverityBadge severity={w.severity} />
            <p className="mt-2">{w.text}</p>
            {w.source?.url && (
              <a href={w.source.url} target="_blank" rel="noreferrer" className="mt-1 inline-flex min-h-12 items-center gap-1 text-sm font-semibold text-primary underline">
                {t('ix.source', { name: w.source.name })}
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            )}
          </li>
        ))}
      </ul>
      <BigButton onClick={onClose}>{t('ix.ok')}</BigButton>
    </Sheet>
  );
}
