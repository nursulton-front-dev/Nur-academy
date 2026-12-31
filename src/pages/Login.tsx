import React, { useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Seo } from '../components/Seo';
import AuthLayout from '../components/auth/AuthLayout';
import GoogleButton from '../components/auth/GoogleButton';
import { TextField, PasswordField, FormAlert } from '../components/forms/Field';
import { primaryAction, textAction } from '../components/app/actionStyles';
import { authHref, safeNext } from '../lib/authRedirect';
import { emailError, requiredPasswordError, translateAuthError } from '../lib/authValidation';

interface Errors {
  email?: string | null;
  password?: string | null;
  form?: string | null;
}

export default function Login() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const found: Errors = { email: emailError(email), password: requiredPasswordError(password) };
    if (found.email || found.password) {
      setErrors(found);
      (found.email ? emailRef : passwordRef).current?.focus();
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) {
        const view = translateAuthError(error.message, error.status);
        setErrors({ [view.field]: view.message });
        setSubmitting(false);
        (view.field === 'email' ? emailRef : passwordRef).current?.focus();
        return;
      }
      navigate(next, { replace: true });
    } catch (err) {
      console.error('[login] sign-in failed:', err);
      setErrors({ form: translateAuthError('network').message });
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Tizimga kirish"
      footer={
        <>
          Hisobingiz yoʻqmi?{' '}
          <Link to={authHref('signup', next)} className={textAction}>
            Roʻyxatdan oʻtish
          </Link>
        </>
      }
    >
      <Seo title="Tizimga kirish | Sultan’s Academy" description="Sultan’s Academy taʼlim platformasiga kirish." canonicalPath="/login" />

      <form onSubmit={handleSubmit} noValidate className="space-y-5" aria-describedby={errors.form ? 'login-form-error' : undefined}>
        {errors.form && (
          <FormAlert tone="error" id="login-form-error">
            {errors.form}
          </FormAlert>
        )}
        <TextField
          id="login-email"
          label="Elektron pochta"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(v) => {
            setEmail(v);
            if (errors.email) setErrors((p) => ({ ...p, email: null }));
          }}
          error={errors.email}
          inputRef={emailRef}
        />
        <PasswordField
          id="login-password"
          label="Parol"
          autoComplete="current-password"
          value={password}
          onChange={(v) => {
            setPassword(v);
            if (errors.password) setErrors((p) => ({ ...p, password: null }));
          }}
          error={errors.password}
          inputRef={passwordRef}
          labelAside={
            <Link to={authHref('forgot-password', next)} className="text-sm font-semibold text-link hover:underline underline-offset-4">
              Parolni unutdingizmi?
            </Link>
          }
        />
        <button type="submit" disabled={submitting} className={`${primaryAction} w-full py-3.5 text-base`}>
          {submitting && <Loader2 className="h-5 w-5 animate-spin" aria-hidden />}
          {submitting ? 'Kirilmoqda…' : 'Kirish'}
        </button>
      </form>

      <GoogleButton next={next} onError={(message) => setErrors({ form: message })} />
    </AuthLayout>
  );
}
