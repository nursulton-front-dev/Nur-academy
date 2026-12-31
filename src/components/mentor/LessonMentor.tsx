import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { coursePath } from '../../lib/courses';
import { askMentor, hasMentorAccess, MentorError, MENTOR_QUESTION_MAX, type MentorTurn } from '../../lib/mentorService';
import { inputBase, inputOk, primaryAction, textAction } from '../app/actionStyles';
import ReportAnswer from './ReportAnswer';

interface LessonMentorProps {
  slug: string;
  courseId: string;
  lessonId: string;
}

const STARTERS = ['Mavzuni soddaroq tushuntiring', 'Kundalik hayotdan misol keltiring', 'Eng muhim uchta fikrni ayting'];

/** Questions about the open lesson. The mentor answers from the lesson text only and shows where it took the answer. */
export default function LessonMentor({ slug, courseId, lessonId }: LessonMentorProps) {
  const { user } = useAuth();
  const [access, setAccess] = useState<'checking' | 'open' | 'locked'>('checking');
  const [turns, setTurns] = useState<MentorTurn[]>([]);
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<MentorError | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const lessonRef = useRef(lessonId);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let stale = false;
    if (!user) {
      setAccess('locked');
      return;
    }
    hasMentorAccess(user.id).then(
      (open) => !stale && setAccess(open ? 'open' : 'locked'),
      () => !stale && setAccess('locked'),
    );
    return () => {
      stale = true;
    };
  }, [user]);

  // Another lesson starts an empty conversation.
  useEffect(() => {
    lessonRef.current = lessonId;
    setTurns([]);
    setQuestion('');
    setError(null);
    setBusy(false);
  }, [lessonId]);

  const ask = async (raw: string) => {
    const text = raw.trim();
    if (text.length < 3 || busy) return;
    const history = turns;
    setTurns([...history, { role: 'user', text }]);
    setQuestion('');
    setError(null);
    setBusy(true);
    try {
      const { turn, remaining: left } = await askMentor({ courseId, lessonId, question: text, history });
      if (lessonRef.current !== lessonId) return;
      setTurns([...history, { role: 'user', text }, turn]);
      setRemaining(left);
    } catch (err) {
      if (lessonRef.current !== lessonId) return;
      const failure = err instanceof MentorError ? err : new MentorError('unavailable', 'AI Mentor hozir javob bera olmayapti.');
      if (failure.code === 'locked') setAccess('locked');
      // The question goes back into the field, so nothing has to be typed again.
      setTurns(history);
      setQuestion(text);
      setError(failure);
    } finally {
      if (lessonRef.current === lessonId) {
        setBusy(false);
        inputRef.current?.focus({ preventScroll: true });
      }
    }
  };

  if (access === 'checking') return null;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    ask(question);
  };

  return (
    <section aria-labelledby="lesson-mentor-heading" className="mt-6 rounded-lg border border-border-card bg-surface p-5 sm:p-7" data-testid="lesson-mentor">
      <div className="flex items-start gap-4">
        <img src="/brand/mentor.svg" alt="" className="h-12 w-12 shrink-0" />
        <div className="min-w-0">
          <h2 id="lesson-mentor-heading" className="font-display text-xl font-bold leading-tight text-text-primary sm:text-2xl">
            Dars boʻyicha savolingiz bormi?
          </h2>
          <p className="mt-1 max-w-[62ch] text-[15px] leading-relaxed text-text-secondary">
            {access === 'locked'
              ? 'AI Mentor savolingizga shu dars matni asosida javob beradi. Bu imkoniyat Pro tarifida.'
              : 'AI Mentor faqat shu dars matniga tayanib javob beradi va javob qaysi qismdan olinganini koʻrsatadi.'}
          </p>
          {access === 'locked' && (
            <Link to={coursePath(slug, 'obuna')} className={`${textAction} mt-3`}>
              Pro tarif haqida
            </Link>
          )}
        </div>
      </div>

      {access === 'open' && (
        <>
          <div aria-live="polite" className={turns.length ? 'mt-6 space-y-5' : ''}>
            {turns.map((turn, i) =>
              turn.role === 'user' ? (
                <p key={i} className="ml-auto w-fit max-w-[85%] rounded-lg bg-surface-hover px-4 py-3 text-[15px] leading-relaxed text-text-primary">
                  {turn.text}
                </p>
              ) : (
                <div key={i} className="max-w-[70ch] border-l-4 border-gold-accent pl-4">
                  <p className="whitespace-pre-line text-base leading-relaxed text-text-primary">{turn.text}</p>
                  {turn.sources && turn.sources.length > 0 && (
                    <p className="mt-2 flex items-start gap-2 text-sm text-text-secondary">
                      <BookOpen className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                      <span>Darsdagi manba: {turn.sources.join(', ')}</span>
                    </p>
                  )}
                  {turn.grounded && turn.requestId && (
                    <div className="mt-2">
                      <ReportAnswer requestId={turn.requestId} question={turns[i - 1]?.text ?? ''} answer={turn.text} />
                    </div>
                  )}
                </div>
              ),
            )}
            {busy && (
              <p className="flex items-center gap-2 text-[15px] text-text-secondary">
                <Loader2 className="h-4 w-4 animate-spin text-progress" aria-hidden /> Dars matnidan qidirilmoqda…
              </p>
            )}
          </div>

          {turns.length === 0 && !busy && (
            <div className="mt-5 flex flex-wrap gap-2">
              {STARTERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => ask(s)}
                  className="rounded-md border border-border-strong px-3.5 py-2 text-left text-sm font-semibold text-text-primary transition-colors hover:border-accent-blue hover:text-accent-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={submit} className="mt-5 flex flex-col gap-3 sm:flex-row">
            <label htmlFor="lesson-mentor-input" className="sr-only">
              AI Mentorga savol
            </label>
            <input
              ref={inputRef}
              id="lesson-mentor-input"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              maxLength={MENTOR_QUESTION_MAX}
              placeholder="Savolingizni yozing"
              autoComplete="off"
              aria-describedby="lesson-mentor-note"
              className={`${inputBase} ${inputOk} min-w-0 flex-1`}
            />
            <button type="submit" disabled={busy || question.trim().length < 3} className={`${primaryAction} shrink-0`}>
              Soʻrash
            </button>
          </form>
          {error && (
            <p role="alert" className="mt-3 text-[15px] font-semibold text-error-red">
              {error.message}
            </p>
          )}
          <p id="lesson-mentor-note" className="mt-3 text-sm text-text-secondary">
            {remaining !== null ? `Bugun yana ${remaining} ta savol berishingiz mumkin. ` : ''}
            Sunʼiy intellekt xato qilishi mumkin: muhim joyni dars matni bilan solishtiring.
          </p>
        </>
      )}
    </section>
  );
}
