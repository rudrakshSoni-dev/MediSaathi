import { WifiOff } from 'lucide-react';
import { useUi } from '../store/ui.js';
import { useT } from '../i18n/index.js';

export function OfflineBanner() {
  const online = useUi((s) => s.online);
  const t = useT();
  if (online) return null;
  return (
    <div role="status" className="flex items-center justify-center gap-2 bg-warning-soft px-4 py-2 text-center font-semibold text-fg">
      <WifiOff className="size-5 shrink-0" aria-hidden="true" />
      <span>{t('offline.banner')}</span>
    </div>
  );
}
