import React, { useEffect, useRef } from 'react';
import { AlertCircle, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import { primaryAction, secondaryAction } from './actionStyles';

import type { ExitNote, ExitNoteTone } from '../../lib/exitNotes';

interface ExitConfirmDialogProps {
  open: boolean;
  title: string;
  /** Exact facts about what is kept / lost and whether a timer keeps running. */
  notes: ExitNote[];
  /** "Qolish": close and return to the same question with the same answer. */
  onStay: () => void;
  /** Escape: close and return focus to the control that opened the dialog. */
  onDismiss: () => void;
  /** "Chiqish": leave for the current course overview. */
  onLeave: () => void;
}

const TONE: Record<ExitNoteTone, { icon: React.ReactNode; cls: string }> = {
  info: { icon: <Clock className="h-5 w-5 shrink-0" aria-hidden />, cls: 'bg-surface-muted border-border-card' },
  warning: { icon: <AlertCircle className="h-5 w-5 shrink-0 text-warning-amber" aria-hidden />, cls: 'bg-cta/10 border-cta/30' },
  saving: { icon: <Loader2 className="h-5 w-5 shrink-0 animate-spin" aria-hidden />, cls: 'bg-surface-muted border-border-card' },
  saved: { icon: <CheckCircle2 className="h-5 w-5 shrink-0 text-progress-strong" aria-hidden />, cls: 'bg-progress-soft border-progress/30' },
  error: { icon: <AlertCircle className="h-5 w-5 shrink-0 text-error-red" aria-hidden />, cls: 'bg-error-soft border-error-red/30' },
};

/** Modal confirmation before leaving a lesson or a running test. Focus starts on "Qolish". */
export default function ExitConfirmDialog({ open, title, notes, onStay, onDismiss, onLeave }: ExitConfirmDialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const stayRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) stayRef.current?.focus({ preventScroll: true });
  }, [open]);

  if (!open) return null;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onDismiss();
      return;
    }
    if (event.key !== 'Tab' || !panelRef.current) return;
    // Keep Tab inside the dialog.
    const focusable: HTMLElement[] = Array.from(panelRef.current.querySelectorAll<HTMLElement>('button:not([disabled])'));
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-slate-950/45 p-4 sm:items-center" onKeyDown={handleKeyDown}>
      {/* Clicking the backdrop is the same as staying. */}
      <div className="absolute inset-0" aria-hidden onClick={onStay} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="exit-dialog-title"
        aria-describedby={notes.length ? 'exit-dialog-notes' : undefined}
        className="na-sans relative w-full max-w-md rounded-2xl border border-border-card bg-surface p-6 shadow-[0_24px_60px_-20px_rgba(6,73,71,0.45)] sm:p-7"
      >
        <h2 id="exit-dialog-title" className="text-xl font-extrabold tracking-tight text-text-primary">
          {title}
        </h2>
        {notes.length > 0 && (
          <ul id="exit-dialog-notes" aria-live="polite" className="mt-4 space-y-2.5">
            {notes.map((n) => (
              <li
                key={n.text}
                data-tone={n.tone}
                className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-[15px] leading-snug text-text-primary ${TONE[n.tone].cls}`}
              >
                {TONE[n.tone].icon}
                <span>{n.text}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onLeave} className={`${secondaryAction} py-3`}>
            Chiqish
          </button>
          <button ref={stayRef} type="button" onClick={onStay} className={`${primaryAction} min-w-[8rem]`}>
            Qolish
          </button>
        </div>
      </div>
    </div>
  );
}
