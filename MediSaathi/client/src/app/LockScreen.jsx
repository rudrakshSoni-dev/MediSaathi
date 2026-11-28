import { useCallback, useEffect, useState } from 'react';
import { Fingerprint, LockKeyhole, LogOut } from 'lucide-react';
import { useSession } from '../store/session.js';
import { useDevice } from '../store/device.js';
import { verify } from '../native/biometric.js';
import { useT } from '../i18n/index.js';
import { BigButton } from '../components/BigButton.jsx';
import { Button } from '../components/Button.jsx';

/**
 * Full-screen app lock (PLAN §8.3) over everything while `locked` is true and someone is signed in.
 * Asks for the fingerprint (or phone PIN) once when it appears; the Unlock button asks again.
 */
export function LockScreen() {
  const t = useT();
  const user = useSession((s) => s.user);
  const logout = useSession((s) => s.logout);
  const ready = useDevice((s) => s.ready);
  const locked = useDevice((s) => s.locked);
  const unlock = useDevice((s) => s.unlock);
  const [busy, setBusy] = useState(false);
  const show = !!user && (locked || !ready);

  const tryUnlock = useCallback(async () => {
    setBusy(true);
    if (await verify('bio.reasonUnlock', { allowPin: true })) unlock();
    setBusy(false);
  }, [unlock]);

  useEffect(() => {
    if (!show || !ready) return undefined;
    // Small delay: the prompt fails if shown while the activity is still resuming.
    const timer = setTimeout(tryUnlock, 400);
    return () => clearTimeout(timer);
  }, [show, ready, tryUnlock]);

  if (!show) return null;
  return (
    <main
      role="dialog"
      aria-modal="true"
      aria-label={t('lock.title')}
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-6 bg-bg p-6 text-center"
    >
      <div className="flex size-20 items-center justify-center rounded-3xl bg-primary text-primary-fg">
        <LockKeyhole className="size-10" aria-hidden="true" />
      </div>
      {ready && (
        <>
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-bold">{t('lock.title')}</h1>
            <p className="text-muted">{t('lock.text')}</p>
          </div>
          <div className="flex w-full max-w-sm flex-col gap-3">
            <BigButton icon={Fingerprint} loading={busy} onClick={tryUnlock}>
              {t('lock.unlock')}
            </BigButton>
            <Button variant="ghost" icon={LogOut} onClick={logout}>
              {t('common.logout')}
            </Button>
          </div>
        </>
      )}
    </main>
  );
}
