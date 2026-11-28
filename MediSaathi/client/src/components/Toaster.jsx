import { CheckCircle2, Info, XCircle } from 'lucide-react';
import { useUi } from '../store/ui.js';

const KIND = {
  success: { Icon: CheckCircle2, cls: 'border-success bg-success-soft' },
  error: { Icon: XCircle, cls: 'border-danger bg-danger-soft' },
  info: { Icon: Info, cls: 'border-border bg-surface' },
};

/** Toast stack fed by the ui store. */
export function Toaster() {
  const toasts = useUi((s) => s.toasts);
  const dismiss = useUi((s) => s.dismiss);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex flex-col items-center gap-2 p-4">
      {toasts.map((t) => {
        const { Icon, cls } = KIND[t.kind] ?? KIND.info;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => dismiss(t.id)}
            className={`pointer-events-auto flex min-h-12 w-full max-w-md items-center gap-3 rounded-xl border-2 px-4 py-2 text-left font-semibold text-fg shadow-lg ${cls}`}
          >
            <Icon className="size-6 shrink-0" aria-hidden="true" />
            <span>{t.text}</span>
          </button>
        );
      })}
    </div>
  );
}
