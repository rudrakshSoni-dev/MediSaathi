import { useState } from 'react';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { LogOut, Monitor, Moon, Save, Sun } from 'lucide-react';
import { DDINTER_SOURCE, DEFAULT_MEAL_TIMES, disclaimer, mealTimesSchema, profileFieldsSchema } from '@ms/shared';
import { db } from '../../lib/firebase.js';
import { useSession } from '../../store/session.js';
import { useUi } from '../../store/ui.js';
import { useT } from '../../i18n/index.js';
import { Card } from '../../components/Card.jsx';
import { Field } from '../../components/Field.jsx';
import { Toggle } from '../../components/Toggle.jsx';
import { Segmented } from '../../components/Segmented.jsx';
import { LanguageSwitch } from '../../components/LanguageSwitch.jsx';
import { Sheet } from '../../components/Sheet.jsx';
import { Button } from '../../components/Button.jsx';
import { BigButton } from '../../components/BigButton.jsx';
import { CaregiversCard } from './CaregiversCard.jsx';
import { RemindersCard } from './RemindersCard.jsx';
import { FingerprintCard } from './FingerprintCard.jsx';
import { isNative } from '../../lib/platform.js';

const MEALS = ['wake', 'breakfast', 'lunch', 'dinner', 'bed'];

/** Profile for both roles. Meal times only for patients (they anchor the schedule). */
export function ProfileScreen() {
  const t = useT();
  const user = useSession((s) => s.user);
  const profile = useSession((s) => s.profile);
  const logout = useSession((s) => s.logout);
  const { theme, largeText, language, setTheme, setLargeText, toast } = useUi();
  const isPatient = profile.role === 'patient';

  const [name, setName] = useState(profile.name ?? '');
  const [age, setAge] = useState(String(profile.age ?? ''));
  const [meals, setMeals] = useState({ ...DEFAULT_MEAL_TIMES, ...profile.mealTimes });
  const [errors, setErrors] = useState({});
  const [confirmLogout, setConfirmLogout] = useState(false);

  const ref = doc(db, 'users', user.uid);
  // Don't await: offline writes queue and sync later; failures surface as a toast.
  const save = (data, okText) => {
    updateDoc(ref, { ...data, updatedAt: serverTimestamp() }).catch(() => toast(t('errors.save'), 'error'));
    if (okText) toast(okText, 'success');
  };

  function onSave(e) {
    e.preventDefault();
    const p = profileFieldsSchema.safeParse({ name, age, role: profile.role });
    const m = mealTimesSchema.safeParse(meals);
    const next = {};
    if (!p.success) {
      const fe = p.error.flatten().fieldErrors;
      if (fe.name) next.name = t('signup.err.name');
      if (fe.age) next.age = t('signup.err.age');
    }
    if (isPatient && !m.success) next.meals = t('profile.mealsErr');
    setErrors(next);
    if (Object.keys(next).length) return;
    save({ name: p.data.name, age: p.data.age, ...(isPatient ? { mealTimes: m.data } : {}) }, t('profile.saved'));
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold">{t('profile.title')}</h1>

      <form onSubmit={onSave} className="flex flex-col gap-4" noValidate>
        <Card className="flex flex-col gap-4">
          <h2 className="text-xl font-bold">{t('profile.about')}</h2>
          <Field label={t('profile.name')} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
          <Field label={t('profile.age')} type="number" inputMode="numeric" min={1} max={120} value={age} onChange={(e) => setAge(e.target.value)} error={errors.age} />
          <p className="text-sm text-muted">{t('profile.signedIn', { email: user.email })}</p>
        </Card>

        {isPatient && (
          <Card className="flex flex-col gap-4">
            <div>
              <h2 className="text-xl font-bold">{t('profile.meals')}</h2>
              <p className="text-sm text-muted">{t('profile.mealsHint')}</p>
            </div>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-3">
              {MEALS.map((key) => (
                <Field key={key} label={t(`meal.${key}`)} type="time" value={meals[key]} onChange={(e) => setMeals((m) => ({ ...m, [key]: e.target.value }))} />
              ))}
            </div>
            {errors.meals && (
              <p role="alert" className="text-sm font-semibold text-danger">
                {errors.meals}
              </p>
            )}
          </Card>
        )}

        <BigButton type="submit" icon={Save}>
          {t('profile.save')}
        </BigButton>
      </form>

      {isPatient && <CaregiversCard />}

      {isNative && isPatient && <RemindersCard />}
      {isNative && <FingerprintCard />}

      <Card className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">{t('profile.display')}</h2>
        <LanguageSwitch onChange={(v) => save({ language: v })} />
        <Segmented
          label={t('profile.theme')}
          value={theme}
          options={[
            { value: 'system', label: t('theme.system'), icon: Monitor },
            { value: 'light', label: t('theme.light'), icon: Sun },
            { value: 'dark', label: t('theme.dark'), icon: Moon },
          ]}
          onChange={(v) => {
            setTheme(v);
            save({ theme: v });
          }}
        />
        <Toggle
          label={t('profile.largeText')}
          description={t('profile.largeTextHint')}
          checked={largeText}
          onChange={(v) => {
            setLargeText(v);
            save({ largeText: v });
          }}
        />
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">{t('profile.aboutApp')}</h2>
        <p className="text-sm text-muted">{disclaimer(language)}</p>
        <p className="text-sm text-muted">{t('profile.ddinter', { source: DDINTER_SOURCE })}</p>
        <Button variant="secondary" icon={LogOut} onClick={() => setConfirmLogout(true)}>
          {t('common.logout')}
        </Button>
      </Card>

      <Sheet open={confirmLogout} onClose={() => setConfirmLogout(false)} title={t('profile.logoutTitle')}>
        <p className="mb-4 text-muted">{t('profile.logoutText')}</p>
        <div className="flex flex-col gap-3">
          <Button size="lg" variant="danger" icon={LogOut} onClick={logout}>
            {t('profile.logoutYes')}
          </Button>
          <Button size="lg" variant="secondary" onClick={() => setConfirmLogout(false)}>
            {t('common.cancel')}
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
