import { useEffect, useState } from 'react';
import { Mic } from 'lucide-react';
import { isVoiceAvailable, listen } from '../../native/voice.js';
import { useUi } from '../../store/ui.js';
import { useT } from '../../i18n/index.js';

/**
 * Big mic: listens once and hands the transcript to onText (the text box stays editable).
 * Hidden when speech recognition is unavailable; the keyboard mic still works.
 * @param {{ onText: (s: string) => void, disabled?: boolean }} props
 */
export function MicButton({ onText, disabled }) {
  const t = useT();
  const language = useUi((s) => s.language);
  const toast = useUi((s) => s.toast);
  const [available, setAvailable] = useState(false);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    isVoiceAvailable().then(setAvailable);
  }, []);
  if (!available) return null;

  async function start() {
    setListening(true);
    try {
      onText(await listen({ locale: language }));
    } catch (e) {
      toast(e.message === 'NO_PERMISSION' ? t('voice.noPermission') : t('voice.noMatch'), 'error');
    }
    setListening(false);
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={start}
        disabled={disabled || listening}
        aria-label={listening ? t('voice.listening') : t('voice.tap')}
        className={`flex size-24 items-center justify-center rounded-full bg-primary text-primary-fg shadow-lg disabled:opacity-60 ${listening ? 'animate-pulse ring-8 ring-primary-soft' : ''}`}
      >
        <Mic className="size-12" aria-hidden="true" />
      </button>
      <span className="font-semibold text-muted">
        {listening ? t('voice.listening') : t('voice.tap')}
      </span>
    </div>
  );
}
