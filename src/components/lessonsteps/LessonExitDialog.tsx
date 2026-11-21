import React, { useEffect, useRef } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { exitDialogMessage, type LessonSaveState } from '../../lib/lessonSaveState';
import { primaryAction, secondaryAction } from '../app/actionStyles';

interface LessonExitDialogProps {
  open: boolean;
  saveState: LessonSaveState;
  /** "Darsda qolish": close and return to the same question. */
  onStay: () => void;
  /** Escape: close and return focus to the back button. */
  onDismiss: () => void;
  /** "Kursga qaytish": leave for the current course home. */
  onLeave: () => void;
}

const TONE: Partial<Record<LessonSaveState, { icon: React.ReactNode; cls: string }>> = {
  unsaved: { icon: <AlertCircle className="h-5 w-5" aria-hidden />, cls: 'bg-cta/10 text-text-primary border-cta/30' },
  saving: { icon: <Loader2 className="h-5 w-5 animate-spin" aria-hidden />, cls: 'bg-surface-muted text-text-primary border-border-card' },
  saved: { icon: <CheckCircle2 className="h-5 w-5 text-progress-strong" aria-hidden />, cls: 'bg-progress-soft text-text-primary border-progress/30' },
  error: { icon: <AlertCircle className="h-5 w-5 text-error-red" aria-hidden />, cls: 'bg-error-soft text-text-primary border-error-red/30' },
  guest: { icon: <AlertCircle className="h-5 w-5" aria-hidden />, cls: 'bg-surface-muted text-text-primary border-border-card' },
};

/** Modal confirmation before leaving a lesson. Focus starts on "Darsda qolish". */
export default function LessonExitDialog({ open, saveState, onStay, onDismiss, onLeave }: LessonExitDialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const stayRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) stayRef.current?.focus({ preventScroll: true });
  }, [open]);

  if (!open) return null;

  const message = exitDialogMessage(saveState);
  const tone = TONE[saveState];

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
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/45 p-4 sm:items-center" onKeyDown={handleKeyDown}>
      {/* Clicking the backdrop is the same as staying. */}
      <div className="absolute inset-0" aria-hidden onClick={onStay} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lesson-exit-title"
        aria-describedby={message ? 'lesson-exit-message' : undefined}
        className="na-sans relative w-full max-w-md rounded-2xl border border-border-card bg-surface p-6 shadow-[0_24px_60px_-20px_rgba(6,73,71,0.45)] sm:p-7"
      >
        <h2 id="lesson-exit-title" className="text-xl font-extrabold tracking-tight text-text-primary">
          Darsdan chiqasizmi?
        </h2>
        {message && (
          <p
            id="lesson-exit-message"
            aria-live="polite"
            className={`mt-4 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-[15px] leading-snug ${tone?.cls ?? ''}`}
          >
            {tone?.icon}
            <span>{message}</span>
          </p>
        )}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onLeave} className={`${secondaryAction} py-3`}>
            Kursga qaytish
          </button>
          <button ref={stayRef} type="button" onClick={onStay} className={primaryAction}>
            Darsda qolish
          </button>
        </div>
      </div>
    </div>
  );
}
