import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useT } from '../i18n/index.js';

/** Bottom sheet dialog. Esc or backdrop closes it. */
export function Sheet({ open, onClose, title, children }) {
  const ref = useRef(null);
  const t = useT();
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement;
    ref.current?.querySelector('button, [href], input, select, textarea')?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="safe-bottom relative max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-surface p-5 shadow-xl sm:rounded-3xl"
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="flex size-12 items-center justify-center rounded-full hover:bg-surface-2"
          >
            <X className="size-6" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
