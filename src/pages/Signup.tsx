import React, { useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, MailCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Seo } from '../components/Seo';
import AuthLayout from '../components/auth/AuthLayout';
import GoogleButton from '../components/auth/GoogleButton';
import PasswordStrength from '../components/auth/PasswordStrength';
import { TextField, PasswordField, FormAlert } from '../components/forms/Field';
import { primaryAction, secondaryAction, textAction } from '../components/app/actionStyles';
import { authHref, safeNext } from '../lib/authRedirect';
import {
  NEW_PASSWORD_MIN, confirmPasswordError, emailError, nameError, newPasswordError, translateAuthError,
} from '../lib/authValidation';

type FieldKey = 'name' | 'email' | 'password' | 'confirm';
type Errors = Partial<Record<FieldKey | 'form', string | null>>;

/**
 * Registration with the existing schema: full name (stored as full_name,
 * role student), email, password (min 6) and its confirmation. The project
 * auto-confirms email, so a session normally comes back at once; if
 * confirmation is ever switched on, the "check your email" state handles it.
 */
export default function Signup() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const [values, setValues] = useState<Record<FieldKey, string>>({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [emailTaken, setEmailTaken] = useState(false);
  const refs = {
    name: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    password: useRef<HTMLInputElement>(null),
    confirm: useRef<HTMLInputElement>(null),
  };

  const set = (key: FieldKey) => (value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: null }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const found: Errors = {
      name: nameError(values.name),
      email: emailError(values.email),
      password: newPasswordError(values.password, NEW_PASSWORD_MIN),
      confirm: confirmPasswordError(values.password, values.confirm),
    };
    const firstInvalid = (['name', 'email', 'password', 'confirm'] as FieldKey[]).find((k) => found[k]);
    if (firstInvalid) {
      setErrors(found);
      refs[firstInvalid].current?.focus();
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: values.email.trim(),
        password: values.password,
        options: {
          data: { full_name: values.name.trim(), role: 'student' },
          emailRedirectTo: `${window.location.origin}${next}`,
        },
      });
      if (error) {
        const view = translateAuthError(error.message, error.status);
        setErrors({ [view.field]: view.message });
        setEmailTaken(view.code === 'email_taken');
        setSubmitting(false);
        if (view.field === 'email' && view.code !== 'email_taken') refs.email.current?.focus();
        if (view.field === 'password') refs.password.current?.focus();
        return;
      }
      if (data.session) {
        navigate(next, { replace: true });
        return;
      }
      setPendingEmail(values.email.trim());
      setSubmitting(false);
    } catch (err) {
      console.error('[signup] failed:', err);
      setErrors({ form: translateAuthError('network').message });
      setSubmitting(false);
    }
  };

  if (pendingEmail) {
    return <ConfirmEmailState email={pendingEmail} next={next} />;
  }

  return (
    <AuthLayout
      title="Roʻyxatdan oʻtish"
      footer={
        <>
          Hisobingiz bormi?{' '}
          <Link to={authHref('login', next)} className={textAction}>
            Kirish
          </Link>
        </>
      }
    >
      <Seo
        title="Roʻyxatdan oʻtish | Sultan’s Academy"
        description="Sultan’s Academy platformasida roʻyxatdan oʻting va attestatsiyaga tayyorgarlikni boshlang."
        canonicalPath="/signup"
      />
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {errors.form && (
          <FormAlert tone="error">
            <p>{errors.form}</p>
            {emailTaken && (
              <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                <Link to={authHref('login', next)} className={textAction}>Tizimga kirish</Link>
                <Link to={authHref('forgot-password', next)} className={textAction}>Parolni tiklash</Link>
              </p>
            )}
          </FormAlert>
        )}
        <TextField id="signup-name" label="Ism va familiya" autoComplete="name" value={values.name} onChange={set('name')} error={errors.name} inputRef={refs.name} />
        <TextField
          id="signup-email"
          label="Elektron pochta"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={values.email}
          onChange={set('email')}
          error={errors.email}
          inputRef={refs.email}
        />
        <PasswordField
          id="signup-password"
          label="Parol"
          autoComplete="new-password"
          value={values.password}
          onChange={set('password')}
          error={errors.password}
          inputRef={refs.password}
          hint={<PasswordStrength password={values.password} minLength={NEW_PASSWORD_MIN} />}
        />
        <PasswordField
          id="signup-confirm"
          label="Parolni takrorlang"
          autoComplete="new-password"
          value={values.confirm}
          onChange={set('confirm')}
          error={errors.confirm}
          inputRef={refs.confirm}
        />
        <button type="submit" disabled={submitting} className={`${primaryAction} w-full py-3.5 text-base`}>
          {submitting && <Loader2 className="h-5 w-5 animate-spin" aria-hidden />}
          {submitting ? 'Hisob yaratilmoqda…' : 'Hisob yaratish'}
        </button>
      </form>

      <GoogleButton next={next} onError={(message) => setErrors({ form: message })} />
    </AuthLayout>
  );
}

/** Shown only when the project requires email confirmation before the first session. */
function ConfirmEmailState({ email, next }: { email: string; next: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const resend = async () => {
    if (state === 'sending') return;
    setState('sending');
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: `${window.location.origin}${next}` },
    });
    setState(error ? 'error' : 'sent');
  };

  return (
    <AuthLayout title="Pochtangizni tasdiqlang" description={<>Tasdiqlash havolasini <strong className="text-text-primary">{email}</strong> manziliga yubordik. Havolani ochganingizdan keyin shu yerga qaytasiz.</>}>
      <div className="space-y-4">
        <MailCheck className="h-10 w-10 text-accent-blue" aria-hidden />
        {state === 'sent' && <FormAlert tone="success">Havola qayta yuborildi.</FormAlert>}
        {state === 'error' && <FormAlert tone="error">Havolani qayta yuborib boʻlmadi. Birozdan keyin urinib koʻring.</FormAlert>}
        <button type="button" onClick={resend} disabled={state === 'sending'} className={`${secondaryAction} w-full py-3`}>
          {state === 'sending' ? 'Yuborilmoqda…' : 'Havolani qayta yuborish'}
        </button>
        <Link to={authHref('login', next)} className={`${primaryAction} w-full py-3.5 text-base`}>
          Kirish
        </Link>
      </div>
    </AuthLayout>
  );
}
