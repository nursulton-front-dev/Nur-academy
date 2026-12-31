import React, { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Loader2, MailCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Seo } from '../components/Seo';
import AuthLayout from '../components/auth/AuthLayout';
import { TextField, FormAlert } from '../components/forms/Field';
import { primaryAction, secondaryAction, textAction } from '../components/app/actionStyles';
import { authHref, safeNext } from '../lib/authRedirect';
import { emailError, translateAuthError } from '../lib/authValidation';
import { clearResetReturn, rememberResetReturn } from '../lib/resetReturn';

/**
 * Step 1 of recovery: ask for the email, then confirm the email was sent.
 * The confirmation is the same whether or not an account exists, so the form
 * cannot be used to probe which emails are registered.
 */
export default function ForgotPassword() {
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const send = async (address: string) => {
    setSubmitting(true);
    setFormError(null);
    try {
      rememberResetReturn(next);
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(address, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (resetError) {
        const view = translateAuthError(resetError.message, resetError.status);
        // Only transport / rate-limit problems are shown; anything else keeps the neutral reply.
        if (view.field === 'form' && (resetError.status === 429 || /fetch|network|rate/i.test(resetError.message))) {
          clearResetReturn();
          setFormError(view.message);
          return;
        }
      }
      setSentTo(address);
    } catch (err) {
      console.error('[forgot-password] failed:', err);
      clearResetReturn();
      setFormError(translateAuthError('network').message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const problem = emailError(email);
    if (problem) {
      setError(problem);
      emailRef.current?.focus();
      return;
    }
    await send(email.trim());
  };

  const backToLogin = (
    <Link to={authHref('login', next)} className={textAction}>
      Kirishga qaytish
    </Link>
  );

  if (sentTo) {
    return (
      <AuthLayout
        title="Pochtangizni tekshiring"
        description={
          <>
            Agar <strong className="text-text-primary">{sentTo}</strong> bilan hisob boʻlsa, parolni yangilash havolasi yuborildi.
            Xat kelmasa, “Spam” jildini ham koʻring.
          </>
        }
        footer={backToLogin}
      >
        <Seo title="Parolni tiklash | Sultan’s Academy" description="Parolni tiklash havolasi yuborildi." noindex />
        <div className="space-y-4">
          <MailCheck className="h-10 w-10 text-accent-blue" aria-hidden />
          {formError && <FormAlert tone="error">{formError}</FormAlert>}
          <button type="button" onClick={() => send(sentTo)} disabled={submitting} className={`${secondaryAction} w-full py-3`}>
            {submitting ? 'Yuborilmoqda…' : 'Havolani qayta yuborish'}
          </button>
          <button
            type="button"
            onClick={() => {
              setSentTo(null);
              setFormError(null);
            }}
            className={`${secondaryAction} w-full py-3`}
          >
            Boshqa pochta kiritish
          </button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Parolni tiklash"
      description="Hisobingiz pochtasini kiriting — parolni yangilash havolasini yuboramiz."
      footer={backToLogin}
    >
      <Seo title="Parolni tiklash | Sultan’s Academy" description="Sultan’s Academy hisobingiz parolini tiklash." noindex />
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {formError && <FormAlert tone="error">{formError}</FormAlert>}
        <TextField
          id="forgot-email"
          label="Elektron pochta"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(v) => {
            setEmail(v);
            if (error) setError(null);
          }}
          error={error}
          inputRef={emailRef}
        />
        <button type="submit" disabled={submitting} className={`${primaryAction} w-full py-3.5 text-base`}>
          {submitting && <Loader2 className="h-5 w-5 animate-spin" aria-hidden />}
          {submitting ? 'Yuborilmoqda…' : 'Havola yuborish'}
        </button>
      </form>
    </AuthLayout>
  );
}
