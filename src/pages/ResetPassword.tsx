import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, CheckCircle2, LinkIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Seo } from '../components/Seo';
import AuthLayout from '../components/auth/AuthLayout';
import PasswordStrength from '../components/auth/PasswordStrength';
import { PasswordField, FormAlert } from '../components/forms/Field';
import { primaryAction, textAction } from '../components/app/actionStyles';
import { NEW_PASSWORD_MIN, confirmPasswordError, newPasswordError, translateAuthError } from '../lib/authValidation';
import { clearResetReturn, peekResetReturn } from '../lib/resetReturn';

type Stage = 'checking' | 'expired' | 'form' | 'done';

/** How long to wait for Supabase to turn the link into a recovery session. */
const RECOVERY_WAIT_MS = 2500;

function linkHasError(): boolean {
  const combined = `${window.location.hash}&${window.location.search}`;
  return /error=|otp_expired|access_denied/.test(combined);
}

/** True when the page was opened from a recovery email (implicit hash or PKCE code). */
function openedFromRecoveryLink(): boolean {
  const combined = `${window.location.hash}&${window.location.search}`;
  return /type=recovery|access_token=|[?&]code=/.test(combined);
}

/** Step 2 of recovery: the link from the email opens this page. */
export default function ResetPassword() {
  const navigate = useNavigate();
  // Captured on first render: supabase-js strips the token from the URL right after.
  const [fromLink] = useState(openedFromRecoveryLink);
  const [stage, setStage] = useState<Stage>(() => (linkHasError() ? 'expired' : 'checking'));
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ password?: string | null; confirm?: string | null; form?: string | null }>({});
  const [submitting, setSubmitting] = useState(false);
  const [returnTo] = useState(peekResetReturn);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);

  // The form opens only for a recovery link — never for an ordinary signed-in
  // session (that would let anyone at an unlocked device change the password
  // without the old one). A late PASSWORD_RECOVERY still opens the form.
  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || (fromLink && session)) {
        setStage((current) => (current === 'checking' || current === 'expired' ? 'form' : current));
      }
    });
    const timer = window.setTimeout(() => {
      supabase.auth.getSession().then(({ data }) => {
        setStage((current) => (current === 'checking' ? (fromLink && data.session ? 'form' : 'expired') : current));
      });
    }, RECOVERY_WAIT_MS);
    return () => {
      listener.subscription.unsubscribe();
      window.clearTimeout(timer);
    };
  }, [fromLink]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const found = {
      password: newPasswordError(password, NEW_PASSWORD_MIN),
      confirm: confirmPasswordError(password, confirm),
    };
    if (found.password || found.confirm) {
      setErrors(found);
      (found.password ? passwordRef : confirmRef).current?.focus();
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        const view = translateAuthError(error.message, error.status);
        if (/session|jwt|expired/i.test(error.message)) {
          setStage('expired');
        } else {
          setErrors(view.field === 'password' ? { password: view.message } : { form: view.message });
          passwordRef.current?.focus();
        }
        setSubmitting(false);
        return;
      }
      setStage('done');
    } catch (err) {
      console.error('[reset-password] failed:', err);
      setErrors({ form: translateAuthError('network').message });
      setSubmitting(false);
    }
  };

  const seo = <Seo title="Yangi parol | Sultan’s Academy" description="Sultan’s Academy hisobingiz uchun yangi parol." noindex />;

  if (stage === 'checking') {
    return (
      <AuthLayout title="Yangi parol">
        {seo}
        <p className="flex items-center gap-2 text-[15px] text-text-secondary" role="status">
          <Loader2 className="h-5 w-5 animate-spin text-accent-blue" aria-hidden />
          Havola tekshirilmoqda…
        </p>
      </AuthLayout>
    );
  }

  if (stage === 'expired') {
    return (
      <AuthLayout
        title="Havola eskirgan"
        description="Parolni tiklash havolasi muddati tugagan yoki u allaqachon ishlatilgan. Yangi havola soʻrang — u bir necha daqiqada keladi."
        footer={<Link to="/login" className={textAction}>Kirishga qaytish</Link>}
      >
        {seo}
        <LinkIcon className="mb-5 h-10 w-10 text-accent-blue" aria-hidden />
        <Link to="/forgot-password" className={`${primaryAction} w-full py-3.5 text-base`}>
          Yangi havola soʻrash
        </Link>
      </AuthLayout>
    );
  }

  if (stage === 'done') {
    return (
      <AuthLayout title="Parol yangilandi" description="Yangi parol saqlandi va siz tizimdasiz. Keyingi safar yangi parol bilan kiring.">
        {seo}
        <CheckCircle2 className="mb-5 h-10 w-10 text-success-green" aria-hidden />
        <button type="button" onClick={() => {
            clearResetReturn();
            navigate(returnTo, { replace: true });
          }} className={`${primaryAction} w-full py-3.5 text-base`}>
          Oʻqishni davom ettirish
        </button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Yangi parol" description="Hisobingiz uchun yangi parol oʻylab toping.">
      {seo}
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {errors.form && <FormAlert tone="error">{errors.form}</FormAlert>}
        <PasswordField
          id="reset-password"
          label="Yangi parol"
          autoComplete="new-password"
          value={password}
          onChange={(v) => {
            setPassword(v);
            if (errors.password) setErrors((p) => ({ ...p, password: null }));
          }}
          error={errors.password}
          inputRef={passwordRef}
          hint={<PasswordStrength password={password} minLength={NEW_PASSWORD_MIN} />}
        />
        <PasswordField
          id="reset-confirm"
          label="Parolni takrorlang"
          autoComplete="new-password"
          value={confirm}
          onChange={(v) => {
            setConfirm(v);
            if (errors.confirm) setErrors((p) => ({ ...p, confirm: null }));
          }}
          error={errors.confirm}
          inputRef={confirmRef}
        />
        <button type="submit" disabled={submitting} className={`${primaryAction} w-full py-3.5 text-base`}>
          {submitting && <Loader2 className="h-5 w-5 animate-spin" aria-hidden />}
          {submitting ? 'Saqlanmoqda…' : 'Parolni saqlash'}
        </button>
      </form>
    </AuthLayout>
  );
}
