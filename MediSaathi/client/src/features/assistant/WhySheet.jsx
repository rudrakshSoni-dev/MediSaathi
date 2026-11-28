import { Sheet } from '../../components/Sheet.jsx';
import { BigButton } from '../../components/BigButton.jsx';
import { useT } from '../../i18n/index.js';

/** Shows the tool-backed reasons for one item (or for the whole plan). */
export function WhySheet({ open, title, reasons, onClose }) {
  const t = useT();
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      {reasons.length ? (
        <ul className="mb-4 flex flex-col gap-3">
          {reasons.map((r, i) => (
            <li key={i} className="rounded-xl border-2 border-border p-3">
              <p className="font-bold">{r.item}</p>
              <p>{r.why}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mb-4 text-muted">{t('assistant.noReason')}</p>
      )}
      <p className="mb-4 text-sm text-muted">{t('assistant.whyNote')}</p>
      <BigButton onClick={onClose}>{t('common.close')}</BigButton>
    </Sheet>
  );
}
