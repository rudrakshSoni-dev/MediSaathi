import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { HeartHandshake, Pill, UserPlus } from 'lucide-react';
import { DEFAULT_MEAL_TIMES, TZ_DEFAULT, disclaimer, profileFieldsSchema } from '@ms/shared';
import { auth, db } from '../../lib/firebase.js';
import { authMessage } from '../../lib/authErrors.js';
import { isNative } from '../../lib/platform.js';
import { useSession } from '../../store/session.js';
import { useUi } from '../../store/ui.js';
import { AuthShell } from './AuthShell.jsx';
import { Field } from '../../components/Field.jsx';
import { Segmented } from '../../components/Segmented.jsx';
import { BigButton } from '../../components/BigButton.jsx';
import { LanguageSwitch } from '../../components/LanguageSwitch.jsx';
import { useT } from '../../i18n/index.js';


/** Builds the users/{uid} document (PLAN §11). */
function newUserDoc({ name, age, role }) {
  const { theme, largeText, language } = useUi.getState();
  const now = serverTimestamp();
  return {
    name,
    age,
    role,
    language,
    timezone: TZ_DEFAULT,
    mealTimes: DEFAULT_MEAL_TIMES,
    theme,
    largeText,
    consentAt: now,
    fcmTokens: [],
    ...(role === 'patient' ? { caregiverIds: [] } : { patientIds: [] }),
    createdAt: now,
    updatedAt: now,
  };
}

/** Signup. If already signed in without a profile (interrupted signup), only asks for profile fields. */
export function SignupScreen() {
  const navigate = useNavigate();
  const t = useT();
  const language = useUi((s) => s.language);
  const signedInUser = useSession((s) => s.user);
  const finishing = !!signedInUser;

  const [form, setForm] = useState({ name: '', age: '', role: isNative ? 'patient' : 'caregiver', email: '', password: '' });
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target ? e.target.value : e }));

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    const parsed = profileFieldsSchema.safeParse(form);
    const fe = parsed.success ? {} : parsed.error.flatten().fieldErrors;
    const fieldErrors = {};
    if (fe.name) fieldErrors.name = t('signup.err.name');
    if (fe.age) fieldErrors.age = t('signup.err.age');
    if (!finishing) {
      if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) fieldErrors.email = t('auth.err.email');
      if (form.password.length < 6) fieldErrors.password = t('auth.err.weak');
    }
    if (!agreed) fieldErrors.agreed = t('signup.tick');
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length) return;

    setBusy(true);
    try {
      const uid = finishing ? signedInUser.uid : (await createUserWithEmailAndPassword(auth, form.email.trim(), form.password)).user.uid;
      await setDoc(doc(db, 'users', uid), newUserDoc(parsed.data));
      navigate('/', { replace: true });
    } catch (err) {
      setError(authMessage(err));
      setBusy(false);
    }
  }

  return (
    <AuthShell title={finishing ? t('signup.finishTitle') : t('signup.title')} subtitle={t('signup.subtitle')}>
      <LanguageSwitch />
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <Segmented
          label={t('signup.who')}
          value={form.role}
          options={[
            { value: 'patient', label: t('signup.rolePatient'), icon: Pill },
            { value: 'caregiver', label: t('signup.roleCaregiver'), icon: HeartHandshake },
          ]}
          onChange={set('role')}
        />
        <Field label={t('signup.name')} autoComplete="name" value={form.name} onChange={set('name')} error={errors.name} />
        <Field label={t('signup.age')} type="number" inputMode="numeric" min={1} max={120} value={form.age} onChange={set('age')} error={errors.age} />
        {!finishing && (
          <>
            <Field label={t('login.email')} type="email" autoComplete="email" inputMode="email" value={form.email} onChange={set('email')} error={errors.email} />
            <Field label={t('login.password')} type="password" autoComplete="new-password" hint={t('signup.passwordHint')} value={form.password} onChange={set('password')} error={errors.password} />
          </>
        )}
        <label className="flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border-2 border-border bg-surface p-3">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 size-6 shrink-0 accent-[var(--ms-primary)]" />
          <span>
            <span className="font-semibold">{t('signup.understand')}</span> <span className="text-muted">{disclaimer(language)}</span>
          </span>
        </label>
        {errors.agreed && (
          <p role="alert" className="-mt-2 text-sm font-semibold text-danger">
            {errors.agreed}
          </p>
        )}
        {error && (
          <p role="alert" className="rounded-xl bg-danger-soft p-3 font-semibold text-fg">
            {error}
          </p>
        )}
        <BigButton type="submit" icon={UserPlus} loading={busy}>
          {finishing ? t('signup.finishSubmit') : t('signup.submit')}
        </BigButton>
      </form>
      {!finishing && (
        <p className="text-center">
          {t('signup.have')}{' '}
          <Link to="/login" className="inline-flex min-h-12 items-center font-semibold text-primary underline">
            {t('login.title')}
          </Link>
        </p>
      )}
    </AuthShell>
  );
}
