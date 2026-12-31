import { useEffect, useState } from 'react';
import { AlertTriangle, HelpCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { geografiyaService } from '../../../lib/geografiyaService';
import {
  PASS_PERCENT,
  PracticeDraft,
  PracticeResult,
  PracticeUnavailableError,
  clearDraft,
  newDraft,
  readDraft,
  submitPractice,
  writeDraft,
} from '../../../lib/geografiyaPractice';
import { CLesson, PracticeSubject, fetchLatestResults, practiceSubjectOf } from '../../../lib/geografiyaPackageC';
import CReview from './CReview';

type Status = 'loading' | 'intro' | 'answering' | 'submitting' | 'unavailable' | 'error' | 'done';

/** Server-graded practice of one lesson (package C or the main course); starts behind «Mashqni boshlash». */
export default function CPractice({ lesson: source }: { lesson: CLesson | PracticeSubject }) {
  const { user } = useAuth();
  const lesson = practiceSubjectOf(source) as PracticeSubject;
  const questions = lesson.questions;
  const LESSON_KEY = lesson.lessonKey;
  const target = { examIdText: lesson.examIdText, questionIds: questions.map((q) => q.id) };
  const [draft, setDraft] = useState<PracticeDraft>(() => newDraft());
  const [current, setCurrent] = useState(0);
  const [status, setStatus] = useState<Status>('loading');
  const [message, setMessage] = useState('');
  const [result, setResult] = useState<PracticeResult | null>(null);
  const [restored, setRestored] = useState(false);

  // Restore: a pending (unsent or unchecked) draft wins over the last server result.
  useEffect(() => {
    if (!user) return;
    let active = true;
    const saved = readDraft(user.id, LESSON_KEY);
    if (saved) {
      setDraft(saved);
      setStatus(saved.attemptCreated ? 'unavailable' : 'answering');
      if (saved.attemptCreated) setMessage('Oldingi yuborish tekshirilmay qoldi. Javoblaringiz saqlangan — qayta yuboring.');
      return;
    }
    fetchLatestResults(user.id, [lesson])
      .then((rs) => {
        if (!active) return;
        const r = rs[0]?.result ?? null;
        if (r) {
          setResult(r);
          setRestored(true);
          if (r.passed) geografiyaService.markLessonCompleted(LESSON_KEY, user.id);
          setStatus('done');
        } else {
          setStatus('intro');
        }
      })
      .catch((err: unknown) => {
        if (!active) return;
        setStatus('intro');
        setMessage(err instanceof Error ? err.message : 'Oldingi natijani yuklab bo‘lmadi.');
      });
    return () => {
      active = false;
    };
  }, [user, source]);

  if (!user) {
    return <p className="text-sm text-text-secondary">Mashqni server orqali tekshirish uchun tizimga kiring.</p>;
  }

  const q = questions[current];
  const answered = Object.keys(draft.answers).length;
  const locked = status === 'submitting' || status === 'done';

  const persist = (next: PracticeDraft) => {
    setDraft(next);
    writeDraft(user.id, LESSON_KEY, next);
  };

  const choose = (code: string) => {
    if (locked) return;
    persist({ ...draft, answers: { ...draft.answers, [q.id]: code } });
  };

  const submit = async () => {
    setStatus('submitting');
    setMessage('');
    try {
      const r = await submitPractice(user.id, target, draft, persist);
      clearDraft(user.id, LESSON_KEY);
      if (r.passed) geografiyaService.markLessonCompleted(LESSON_KEY, user.id);
      setResult(r);
      setRestored(false);
      setStatus('done');
    } catch (err: unknown) {
      const retryable = err instanceof PracticeUnavailableError;
      setStatus(retryable ? 'unavailable' : 'error');
      setMessage(
        retryable
          ? `${err.message} Javoblaringiz saqlandi va hech biri xato deb hisoblanmadi. «Qayta yuborish» tugmasini bosing.`
          : err instanceof Error ? err.message : 'Noma’lum xatolik.'
      );
    }
  };

  const retake = () => {
    const fresh = newDraft();
    persist(fresh);
    setResult(null);
    setCurrent(0);
    setStatus('answering');
  };

  if (status === 'loading') return <p className="text-sm text-text-secondary">Yuklanmoqda…</p>;

  if (status === 'intro') {
    return (
      <div className="rounded-lg border border-border-card bg-surface p-4 sm:p-6 space-y-3" data-testid="practice-intro">
        {message && <p role="alert" className="text-sm text-warning-amber">{message}</p>}
        <p className="text-base text-text-primary">
          {questions.length} ta savol. Javoblar serverda har bir savolning o‘z kaliti bilan tekshiriladi; o‘tish chegarasi {PASS_PERCENT}%.
          Mashq keyingi darsni o‘qishga to‘sqinlik qilmaydi.
        </p>
        <button type="button" onClick={() => setStatus('answering')} data-testid="practice-start" className="px-6 py-3 rounded-md bg-accent-blue text-accent-ink text-base font-bold hover:bg-accent-blue/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-blue">
          Mashqni boshlash
        </button>
      </div>
    );
  }

  return (
    <section aria-labelledby="practice-heading" className="bg-surface border border-border-card rounded-lg p-4 sm:p-8 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border-card pb-4">
        <div>
          <h3 id="practice-heading" className="text-lg font-display font-bold text-text-primary flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-accent-blue" />
            Mashq ({questions.length} ta savol)
          </h3>
          <p className="text-sm text-text-secondary mt-1">
            Javoblar serverda har bir savolning o‘z kaliti bilan tekshiriladi. O‘tish chegarasi {PASS_PERCENT}%.
          </p>
        </div>
        {!result && (
          <span className="text-sm font-bold text-accent-blue tabular-nums" data-testid="practice-answered">
            {answered} / {questions.length}
          </span>
        )}
      </header>

      {message && (
        <div role="alert" data-testid="practice-alert" className="flex gap-3 p-4 rounded-md border border-amber-500/40 tint-amber-500 text-sm text-text-primary">
          <AlertTriangle className="w-5 h-5 text-warning-amber shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {result ? (
        <>
          <CReview result={result} questions={questions} restoredFromServer={restored} />
          <button type="button" onClick={retake} className="px-4 py-2.5 rounded-md border border-border-card bg-surface text-sm font-bold text-text-primary hover:bg-surface-hover flex items-center gap-2">
            <RefreshCw className="w-4 h-4" /> Qayta topshirish
          </button>
        </>
      ) : (
        <div className="space-y-5">
          <nav aria-label="Savollar" className="flex flex-wrap gap-1.5">
            {questions.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-current={idx === current ? 'step' : undefined}
                aria-label={`${idx + 1}-savol${draft.answers[item.id] ? ', javob berilgan' : ''}`}
                onClick={() => setCurrent(idx)}
                className={`w-9 h-9 rounded-lg text-sm font-bold ${
                  idx === current
                    ? 'bg-accent-blue text-accent-ink'
                    : draft.answers[item.id]
                      ? 'tint-accent-blue text-accent-blue border border-accent-blue/30'
                      : 'bg-primary-bg text-text-secondary border border-border-card'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </nav>

          <div className="p-4 rounded-md bg-primary-bg border border-border-card space-y-2">
            <p className="text-xs font-bold text-text-secondary ">
              Savol {current + 1} · {q.source_id}
              {q.figure && !q.image && (
                <> · <a href={`#${q.figure}`} className="text-accent-blue underline">{q.figure} rasmiga qarang</a></>
              )}
            </p>
            <p className="text-base text-text-primary leading-relaxed whitespace-pre-line" data-testid="practice-stem">{q.stem}</p>
            {q.image && (
              <a href={q.image} target="_blank" rel="noopener noreferrer" className="block rounded-md overflow-hidden bg-white border border-border-card">
                <img src={q.image} alt="Savolga oid rasm" className="w-full max-h-[420px] object-contain" />
              </a>
            )}
          </div>

          <div role="radiogroup" aria-label="Javob variantlari" className="space-y-2.5">
            {q.options.map((opt) => {
              const selected = draft.answers[q.id] === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={locked}
                  onClick={() => choose(opt.code)}
                  data-option={opt.code}
                  className={`w-full text-left p-3.5 rounded-md border flex items-start gap-3 text-sm ${
                    selected
                      ? 'tint-accent-blue border-accent-blue text-text-primary ring-1 ring-accent-blue/50'
                      : 'bg-surface border-border-card text-text-primary hover:border-text-secondary/40'
                  }`}
                >
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${selected ? 'bg-accent-blue text-accent-ink' : 'bg-primary-bg border border-border-card'}`}>
                    {opt.code}
                  </span>
                  <span className="pt-0.5">{opt.text}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border-card">
            <div className="flex gap-2">
              <button type="button" onClick={() => setCurrent((p) => Math.max(0, p - 1))} disabled={current === 0} className="px-3.5 py-2 rounded-md border border-border-card text-sm font-bold text-text-secondary disabled:opacity-30">
                Oldingisi
              </button>
              <button type="button" onClick={() => setCurrent((p) => Math.min(questions.length - 1, p + 1))} disabled={current === questions.length - 1} className="px-3.5 py-2 rounded-md border border-border-card text-sm font-bold text-text-secondary disabled:opacity-30">
                Keyingisi
              </button>
            </div>
            <button
              type="button"
              onClick={submit}
              disabled={answered < questions.length || status === 'submitting'}
              data-testid="practice-submit"
              className="px-6 py-2.5 rounded-md bg-accent-blue text-accent-ink text-sm font-bold disabled:opacity-40"
            >
              {status === 'submitting' ? 'Tekshirilmoqda…' : status === 'unavailable' ? 'Qayta yuborish' : 'Mashqni tekshirish'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
