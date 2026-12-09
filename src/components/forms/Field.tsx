import React, { useState } from 'react';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import { inputBase, inputInvalid, inputOk } from '../app/actionStyles';

interface BaseFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Shown under the field, linked via aria-describedby; marks the input invalid. */
  error?: string | null;
  /** Neutral help text under the field. */
  hint?: React.ReactNode;
  autoComplete: string;
  inputRef?: React.Ref<HTMLInputElement>;
  onBlur?: () => void;
  /** Extra element on the label row (e.g. "Parolni unutdingizmi?"). */
  labelAside?: React.ReactNode;
  disabled?: boolean;
}

interface TextFieldProps extends BaseFieldProps {
  type?: 'text' | 'email';
  placeholder?: string;
  inputMode?: 'text' | 'email';
}

function FieldShell({
  id,
  label,
  error,
  hint,
  labelAside,
  children,
}: Pick<BaseFieldProps, 'id' | 'label' | 'error' | 'hint' | 'labelAside'> & { children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-text-primary">
          {label}
        </label>
        {labelAside}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} className="flex items-start gap-1.5 text-[13px] font-medium leading-snug text-error-red">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : hint ? (
        <div id={`${id}-hint`} className="text-[13px] leading-snug text-text-secondary">
          {hint}
        </div>
      ) : null}
    </div>
  );
}

function describedBy(id: string, error?: string | null, hint?: React.ReactNode): string | undefined {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

export function TextField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  autoComplete,
  inputRef,
  onBlur,
  labelAside,
  disabled,
  type = 'text',
  placeholder,
  inputMode,
}: TextFieldProps) {
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} labelAside={labelAside}>
      <input
        ref={inputRef}
        id={id}
        name={id}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={`${inputBase} ${error ? inputInvalid : inputOk}`}
      />
    </FieldShell>
  );
}

export function PasswordField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  autoComplete,
  inputRef,
  onBlur,
  labelAside,
  disabled,
}: BaseFieldProps) {
  const [visible, setVisible] = useState(false);
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} labelAside={labelAside}>
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          name={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, hint)}
          className={`${inputBase} pr-12 ${error ? inputInvalid : inputOk}`}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          aria-controls={id}
          aria-label={visible ? 'Parolni yashirish' : 'Parolni koʻrsatish'}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg p-2 text-text-secondary hover:bg-surface-hover hover:text-text-primary"
        >
          {visible ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
        </button>
      </div>
    </FieldShell>
  );
}

/** Form-level message (server errors, success notes). Announced to screen readers. */
export function FormAlert({ tone, children, id }: { tone: 'error' | 'success' | 'info'; children: React.ReactNode; id?: string }) {
  const tones = {
    error: 'border-error-red/30 bg-error-soft text-error-red',
    success: 'border-progress/30 bg-progress-soft text-text-primary',
    info: 'border-border-card bg-surface-hover text-text-primary',
  } as const;
  return (
    <div id={id} role={tone === 'error' ? 'alert' : 'status'} className={`rounded-xl border px-4 py-3 text-sm leading-relaxed ${tones[tone]}`}>
      {children}
    </div>
  );
}
