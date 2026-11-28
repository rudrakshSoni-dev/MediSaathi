import { useState } from 'react';
import { useNavigate } from 'react-router';
import { AlertTriangle, Loader2, Plus, RotateCcw, Send, WifiOff } from 'lucide-react';
import { useUi } from '../../store/ui.js';
import { requireUnlock } from '../../store/device.js';
import { useT } from '../../i18n/index.js';
import { approveProposal, propose, rejectProposal } from '../../lib/agent.js';
import { BigButton } from '../../components/BigButton.jsx';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { MicButton } from './MicButton.jsx';
import { ProposalCard } from './ProposalCard.jsx';
import { EmergencyCard } from './EmergencyCard.jsx';

const CHIPS = ['assistant.chip.schedule', 'assistant.chip.tonight', 'assistant.chip.safe'];

/** AI assistant: goal (voice or text) → proposal → Approve / Reject. Approve is the only write path. */
export function AssistantScreen() {
  const t = useT();
  const navigate = useNavigate();
  const language = useUi((s) => s.language);
  const online = useUi((s) => s.online);
  const toast = useUi((s) => s.toast);
  const [goal, setGoal] = useState('');
  const [state, setState] = useState({ phase: 'idle' }); // idle | loading | proposal | emergency | error
  const [busy, setBusy] = useState(null);

  async function send(text = goal) {
    const g = text.trim();
    if (g.length < 3) return;
    setState({ phase: 'loading' });
    try {
      const r = await propose(g, language);
      setState(
        r.emergency
          ? { phase: 'emergency', message: r.message }
          : { phase: 'proposal', id: r.proposalId, proposal: r.proposal },
      );
    } catch (e) {
      setState({ phase: 'error', message: e.message });
    }
  }

  async function approve() {
    // Fingerprint before the only write path (PLAN §10.6); no-op when the lock is off or on web.
    if (!(await requireUnlock('bio.reasonApprove'))) {
      toast(t('bio.notConfirmed'), 'info');
      return;
    }
    setBusy('approve');
    try {
      const r = await approveProposal(state.id);
      toast(
        t('assistant.approved', { meds: r.medicationIds.length, doses: r.doseEventsCreated }),
        'success',
      );
      navigate('/p/today');
    } catch (e) {
      toast(e.message, 'error');
      setBusy(null);
    }
  }

  async function reject() {
    if (state.proposal.kind === 'schedule' && state.proposal.medications.length) {
      setBusy('reject');
      await rejectProposal(state.id).catch(() => {});
      toast(t('assistant.rejected'), 'info');
    }
    setBusy(null);
    setState({ phase: 'idle' });
    setGoal('');
  }

  if (!online) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold">{t('nav.assistant')}</h1>
        <EmptyState
          icon={WifiOff}
          title={t('assistant.offlineTitle')}
          text={t('assistant.offlineText')}
          action={
            <Button size="lg" icon={Plus} onClick={() => navigate('/p/meds/new')}>
              {t('assistant.addManually')}
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-3xl font-bold">{t('nav.assistant')}</h1>

      {(state.phase === 'idle' || state.phase === 'error') && (
        <>
          <p className="text-lg text-muted">{t('assistant.intro')}</p>
          <MicButton onText={(s) => setGoal((g) => (g ? `${g} ${s}` : s))} />
          <div className="flex flex-col gap-1">
            <label htmlFor="goal" className="font-semibold">
              {t('assistant.inputLabel')}
            </label>
            <textarea
              id="goal"
              rows={3}
              maxLength={500}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder={t('assistant.placeholder')}
              className="rounded-xl border-2 border-border bg-surface px-3 py-2 text-lg text-fg placeholder:text-muted"
            />
          </div>
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label={t('assistant.suggestions')}
          >
            {CHIPS.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setGoal(t(k));
                  send(t(k));
                }}
                className="min-h-12 rounded-full border-2 border-border bg-surface px-4 text-left font-semibold"
              >
                {t(k)}
              </button>
            ))}
          </div>
          {state.phase === 'error' && (
            <Card className="flex flex-col gap-3 border-danger">
              <p className="flex items-center gap-2 font-semibold text-danger">
                <AlertTriangle className="size-5" aria-hidden="true" />
                {t('assistant.failed')}
              </p>
              <p className="text-muted">{state.message}</p>
              <div className="flex flex-wrap gap-2">
                <Button icon={RotateCcw} onClick={() => send()}>
                  {t('common.tryAgain')}
                </Button>
                <Button variant="secondary" icon={Plus} onClick={() => navigate('/p/meds/new')}>
                  {t('assistant.addManually')}
                </Button>
              </div>
            </Card>
          )}
          <BigButton icon={Send} disabled={goal.trim().length < 3} onClick={() => send()}>
            {t('assistant.send')}
          </BigButton>
        </>
      )}

      {state.phase === 'loading' && (
        <Card role="status" aria-live="polite" className="flex items-center gap-4">
          <Loader2 className="size-8 shrink-0 animate-spin text-primary" aria-hidden="true" />
          <div>
            <p className="text-lg font-bold">{t('assistant.loading')}</p>
            <p className="text-muted">{t('assistant.loadingSteps')}</p>
          </div>
        </Card>
      )}

      {state.phase === 'emergency' && (
        <>
          <EmergencyCard message={state.message} />
          <Button size="lg" variant="secondary" onClick={() => setState({ phase: 'idle' })}>
            {t('assistant.back')}
          </Button>
        </>
      )}

      {state.phase === 'proposal' && (
        <ProposalCard proposal={state.proposal} busy={busy} onApprove={approve} onReject={reject} />
      )}
    </div>
  );
}
