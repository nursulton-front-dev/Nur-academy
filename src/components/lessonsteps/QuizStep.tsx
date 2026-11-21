import React, { useEffect, useRef, useState } from 'react';
import { Check, X, ArrowRight, RefreshCw, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { LessonStep } from '../../lib/lessonStepsService';
import { lessonQuizService } from '../../lib/lessonQuizService';
import type { LessonSaveState } from '../../lib/lessonSaveState';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { AIMentorBlock } from '../AIMentorBlock';
import { primaryAction, secondaryAction } from '../app/actionStyles';
import { StepFooter } from './StepComponents';

interface QuizStepProps {
  step: LessonStep;
  onComplete: (completed: boolean) => void;
  /** "Oldingi" control for the footer. */
  back?: React.ReactNode;
  /** Reports what is (not yet) saved, for the exit dialog. */
  onSaveStateChange?: (state: LessonSaveState) => void;
}

const PASS_THRESHOLD = 70;
/** Options longer than this switch the grid to one column so text never gets cramped. */
const SHORT_OPTION_MAX = 48;

/** Phase of the current question's scaffolding flow. */
type QuizPhase = 'answering' | 'hint' | 'explanation' | 'correct';

const collapseSpaces = (s: string) => s.trim().replace(/\s+/g, ' ');

// Compares a typed answer against the expected one. Numbers compare numerically
// (spaces ignored, comma treated as decimal point); text compares trimmed and
// case-insensitively.
function inputMatches(userRaw: string, correctRaw: string): boolean {
  const u = collapseSpaces(userRaw);
  const c = collapseSpaces(correctRaw);
  if (!u || !c) return false;
  const uNum = Number(u.replace(/\s/g, '').replace(',', '.'));
  const cNum = Number(c.replace(/\s/g, '').replace(',', '.'));
  if (!Number.isNaN(uNum) && !Number.isNaN(cNum)) return uNum === cNum;
  return u.toLowerCase() === c.toLowerCase();
}

export default function QuizStep({ step, onComplete, back, onSaveStateChange }: QuizStepProps) {
  const { user } = useAuth();
  const questions = step.questions;
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [phase, setPhase] = useState<QuizPhase>('answering');
  const [attemptCount, setAttemptCount] = useState(0);
  const [wrongPicks, setWrongPicks] = useState<number[]>([]);
  const [correctMap, setCorrectMap] = useState<Record<string, boolean>>({});
  // Questions answered correctly only on the 2nd attempt (partial credit).
  const [secondTryMap, setSecondTryMap] = useState<Record<string, boolean>>({});
  const [showSummary, setShowSummary] = useState(false);
  const [checking, setChecking] = useState(false);
  const [checkFailed, setCheckFailed] = useState(false);
  const [serverCorrectAnswer, setServerCorrectAnswer] = useState<any>(null);
  const [serverExplanation, setServerExplanation] = useState<string | null>(null);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const report = useRef(onSaveStateChange);
  report.current = onSaveStateChange;
  const setSaveState = (s: LessonSaveState) => report.current?.(s);

  useEffect(() => () => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
  }, []);

  if (questions.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-text-secondary">
        Bu qadamda savollar yoʻq.
        <StepFooter back={back}>
          <button type="button" onClick={() => onComplete(true)} className={primaryAction}>Davom etish</button>
        </StepFooter>
      </div>
    );
  }

  const q = questions[index];
  const isInput = q.questionType === 'input';
  const targetCorrectIndex = typeof serverCorrectAnswer === 'number'
    ? serverCorrectAnswer
    : (q.correctIndex >= 0 ? q.correctIndex : -1);
  const correctText = typeof serverCorrectAnswer === 'string'
    ? serverCorrectAnswer
    : (targetCorrectIndex >= 0 ? (q.options[targetCorrectIndex] ?? '') : (q.options[0] ?? ''));

  const correctCount = Object.values(correctMap).filter(Boolean).length;
  const scorePercent = Math.round((correctCount / questions.length) * 100);
  const passed = scorePercent >= PASS_THRESHOLD;
  const twoColumns = q.options.every((o) => o.length <= SHORT_OPTION_MAX);

  // Move to the next question, resetting the per-question scaffolding state.
  const goNext = () => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    setSelected(null);
    setInputValue('');
    setPhase('answering');
    setAttemptCount(0);
    setWrongPicks([]);
    setServerCorrectAnswer(null);
    setServerExplanation(null);
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
    } else {
      setShowSummary(true);
    }
  };

  // Persist the terminal outcome of a question and report the confirmed state.
  const persistAnswer = (selectedIdx: number, isCorrect: boolean, attempts: number) => {
    if (!user) {
      setSaveState('guest');
      return;
    }
    setSaveState('saving');
    void lessonQuizService
      .recordAnswer({
        userId: user.id,
        lessonId: step.lesson_id,
        stepId: step.id,
        questionId: q.id,
        selectedIndex: selectedIdx,
        isCorrect,
        attemptCount: attempts,
      })
      .then((ok) => setSaveState(ok ? 'saved' : 'error'));
  };

  /** Server check of one answer (option index or typed text). Same rules as before the redesign. */
  const checkAnswer = async (answer: number | string, localCorrect: () => boolean | null) => {
    const { data, error } = await supabase.functions.invoke('check-answer', {
      body: { question_id: q.id, user_answer: answer },
    });
    if (error || !data) {
      console.error('QuizStep check-answer error:', error);
      const local = localCorrect();
      return local === null ? null : { isCorrect: local, wrongCount: attemptCount + 1, revealed: null, explanation: null };
    }
    return {
      isCorrect: data.is_correct === true,
      wrongCount: (data.wrong_count as number | undefined) ?? attemptCount + 1,
      revealed: data.correct_answer ?? null,
      explanation: (data.explanation as string | undefined) ?? null,
    };
  };

  const applyResult = (
    res: { isCorrect: boolean; wrongCount: number; revealed: unknown; explanation: string | null },
    storedIndex: number,
    optIdx: number | null
  ) => {
    if (res.isCorrect) {
      const onSecondTry = attemptCount >= 1;
      setCorrectMap((prev) => ({ ...prev, [q.id]: true }));
      if (onSecondTry) setSecondTryMap((prev) => ({ ...prev, [q.id]: true }));
      persistAnswer(storedIndex, true, attemptCount + 1);
      setPhase('correct');
      advanceTimer.current = setTimeout(goNext, onSecondTry ? 1300 : 1000);
      return;
    }
    setAttemptCount(res.wrongCount);
    if (optIdx !== null) setWrongPicks((prev) => [...prev, optIdx]);
    if (res.wrongCount >= 2) {
      setCorrectMap((prev) => ({ ...prev, [q.id]: false }));
      if (res.revealed !== null && res.revealed !== undefined) setServerCorrectAnswer(res.revealed);
      if (res.explanation) setServerExplanation(res.explanation);
      persistAnswer(storedIndex, false, res.wrongCount);
      setPhase('explanation');
    } else {
      // First miss: the question stays open, nothing is stored yet.
      setSaveState('unsaved');
      setPhase('hint');
    }
  };

  const handleCheckOption = async () => {
    if (phase !== 'answering' || selected === null || checking) return;
    const optIdx = selected;
    setChecking(true);
    setCheckFailed(false);
    setSaveState('saving');
    try {
      const res = await checkAnswer(optIdx, () => (q.correctIndex >= 0 ? optIdx === q.correctIndex : null));
      if (!res) {
        setCheckFailed(true);
        setSaveState('error');
        return;
      }
      applyResult(res, optIdx, optIdx);
    } finally {
      setChecking(false);
    }
  };

  const handleCheckInput = async () => {
    if (phase !== 'answering' || !inputValue.trim() || checking) return;
    setChecking(true);
    setCheckFailed(false);
    setSaveState('saving');
    try {
      const res = await checkAnswer(inputValue.trim(), () => (correctText ? inputMatches(inputValue, correctText) : null));
      if (!res) {
        setCheckFailed(true);
        setSaveState('error');
        return;
      }
      applyResult(res, res.isCorrect && targetCorrectIndex >= 0 ? targetCorrectIndex : -1, null);
    } finally {
      setChecking(false);
    }
  };

  const select = (optIdx: number) => {
    if (phase !== 'answering' || wrongPicks.includes(optIdx) || checking) return;
    setSelected(optIdx);
    setCheckFailed(false);
    setSaveState('unsaved');
  };

  // After a hint: return to answering so a different option can be chosen.
  const retryQuestion = () => {
    setSelected(null);
    setInputValue('');
    setPhase('answering');
    setServerCorrectAnswer(null);
    setServerExplanation(null);
  };

  // Full quiz restart from the summary screen.
  const retry = () => {
    setIndex(0);
    setSelected(null);
    setInputValue('');
    setPhase('answering');
    setAttemptCount(0);
    setWrongPicks([]);
    setCorrectMap({});
    setSecondTryMap({});
    setServerCorrectAnswer(null);
    setServerExplanation(null);
    setShowSummary(false);
  };

  /* ── Mini summary ── */
  if (showSummary) {
    return (
      <div className="mx-auto w-full max-w-[560px] space-y-6 py-4">
        <div
          className={`relative space-y-4 overflow-hidden rounded-3xl border-2 p-8 text-center ${
            passed ? 'border-progress/25 bg-progress-soft/60' : 'border-error-red/20 bg-error-soft/60'
          }`}
        >
          <div
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl text-white ${
              passed ? 'bg-progress-strong' : 'bg-error-red'
            }`}
          >
            {passed ? <CheckCircle2 className="h-8 w-8 stroke-[2.5]" aria-hidden /> : <AlertTriangle className="h-8 w-8 stroke-[2.5]" aria-hidden />}
          </div>
          <div className="space-y-1.5">
            <h3 className="text-xl font-extrabold text-text-primary">{passed ? 'Ajoyib natija!' : 'Qayta urinib koʻring'}</h3>
            <p className="text-sm text-text-secondary">
              Toʻgʻri javoblar: <span className="font-extrabold text-text-primary">{correctCount} / {questions.length}</span> ({scorePercent}%)
            </p>
            <p className="mx-auto mt-2 max-w-[340px] text-sm leading-relaxed text-text-secondary">
              {passed
                ? 'Tabriklaymiz, siz ushbu qadamdagi barcha savollarni muvaffaqiyatli yakunladingiz!'
                : `Qadamni muvaffaqiyatli topshirish uchun kamida ${PASS_THRESHOLD}% toʻgʻri javob kerak.`}
            </p>
          </div>
        </div>
        <StepFooter back={back}>
          {passed ? (
            <button type="button" onClick={() => onComplete(true)} className={`${primaryAction} px-7 py-3.5`}>
              Tushundim, keyingi qadam <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          ) : (
            <>
              <button type="button" onClick={retry} className={`${secondaryAction} py-3`}>
                <RefreshCw className="h-4 w-4" aria-hidden /> Qayta urinish
              </button>
              <button type="button" onClick={() => onComplete(false)} className={`${primaryAction} px-7 py-3.5`}>
                Davom etish <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            </>
          )}
        </StepFooter>
      </div>
    );
  }

  const questionId = `quiz-q-${q.id}`;

  /* ── Active question ── */
  return (
    <div className="w-full">
      <p className="text-base font-bold text-warning-amber">
        Savol {index + 1} / {questions.length}
      </p>
      <h3 id={questionId} className="mt-3 max-w-[40ch] text-2xl font-extrabold leading-snug tracking-tight text-text-primary sm:text-3xl lg:max-w-none lg:text-[2.125rem]">
        {q.text}
      </h3>

      {isInput ? (
        <div className="mt-8 max-w-2xl">
          <label htmlFor={`${questionId}-input`} className="sr-only">Javobingiz</label>
          <input
            id={`${questionId}-input`}
            type="text"
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              setSaveState(e.target.value.trim() ? 'unsaved' : 'idle');
            }}
            onKeyDown={(e) => { if (e.key === 'Enter') void handleCheckInput(); }}
            disabled={phase !== 'answering'}
            placeholder="Javobingizni kiriting…"
            autoComplete="off"
            className={`w-full rounded-xl border-2 bg-surface p-4 text-base text-text-primary outline-none transition-colors ${
              phase === 'correct'
                ? 'border-success-green bg-success-green/[0.06] font-semibold'
                : phase === 'hint' || phase === 'explanation'
                ? 'border-error-red bg-error-soft font-semibold'
                : 'border-border-strong focus:border-progress focus:ring-4 focus:ring-progress/20'
            }`}
          />
          {phase === 'explanation' && (
            <p className="mt-3 text-sm font-semibold text-success-green">
              Toʻgʻri javob: <span className="font-bold">{correctText}</span>
            </p>
          )}
        </div>
      ) : (
        <div
          role="radiogroup"
          aria-labelledby={questionId}
          className={`mt-8 grid grid-cols-1 gap-4 ${twoColumns ? 'md:grid-cols-2' : ''}`}
        >
          {q.options.map((option, optIdx) => {
            const isSelected = selected === optIdx;
            const isCorrectOpt = targetCorrectIndex >= 0 && optIdx === targetCorrectIndex;
            const isWrongPick = wrongPicks.includes(optIdx);
            const revealCorrect = phase === 'explanation' || phase === 'correct';
            const locked = phase !== 'answering' || checking;
            const disabled = locked || isWrongPick;

            let row = 'border-border-card bg-surface hover:border-progress/60 hover:bg-progress-soft/40';
            let dot = 'border-text-muted';
            if (revealCorrect && isCorrectOpt) {
              row = 'border-success-green bg-success-green/10';
              dot = 'border-success-green bg-success-green';
            } else if (isWrongPick) {
              row = 'border-error-red bg-error-soft';
              dot = 'border-error-red';
            } else if (isSelected) {
              row = 'border-progress bg-progress-soft';
              dot = 'border-progress';
            } else if (locked) {
              row = 'border-border-card bg-surface opacity-60';
            }

            return (
              <label
                key={optIdx}
                data-answer-option
                data-selected={isSelected || undefined}
                className={`group flex min-h-[72px] items-center gap-4 rounded-2xl border-2 px-5 py-4 transition-colors duration-150 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-progress/30 ${row} ${
                  disabled ? 'cursor-default' : 'cursor-pointer'
                }`}
              >
                <input
                  type="radio"
                  name={questionId}
                  value={optIdx}
                  checked={isSelected}
                  disabled={disabled}
                  onChange={() => select(optIdx)}
                  className="sr-only"
                />
                <span aria-hidden className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 bg-surface ${dot}`}>
                  {isSelected && !isWrongPick && !(revealCorrect && isCorrectOpt) && <span className="h-3 w-3 rounded-full bg-progress" />}
                  {revealCorrect && isCorrectOpt && <Check className="h-4 w-4 stroke-[3] text-white" />}
                  {isWrongPick && <X className="h-4 w-4 stroke-[3] text-error-red" />}
                </span>
                <span aria-hidden className="w-5 shrink-0 text-lg font-bold text-text-primary">{String.fromCharCode(65 + optIdx)}</span>
                <span aria-hidden className="h-8 w-px shrink-0 bg-border-strong" />
                <span className="min-w-0 flex-1 break-words text-base font-medium leading-snug text-text-primary sm:text-lg">
                  <span className="sr-only">{String.fromCharCode(65 + optIdx)}. </span>
                  {option}
                  {revealCorrect && isCorrectOpt && <span className="sr-only"> — toʻgʻri javob</span>}
                  {isWrongPick && <span className="sr-only"> — notoʻgʻri tanlov</span>}
                </span>
              </label>
            );
          })}
        </div>
      )}

      {checkFailed && (
        <p role="alert" className="mt-4 text-sm font-semibold text-error-red">
          Javobni tekshirib boʻlmadi. Internet aloqasini tekshirib, qayta urinib koʻring.
        </p>
      )}

      {/* 1st wrong attempt → hint without the answer, retry with a different option */}
      {phase === 'hint' && (
        <div className="mt-6">
          <AIMentorBlock questionId={q.id} userAnswerIndex={isInput ? -1 : (selected ?? 0)} mode="hint" />
        </div>
      )}

      {/* 2nd wrong attempt → full explanation with the answer, then continue (counts as a miss) */}
      {phase === 'explanation' && (
        <div className="mt-6">
          {serverExplanation ? (
            <div className="rounded-xl border border-border-card bg-surface-muted p-4 text-text-primary">
              <p className="mb-1 text-sm font-semibold">Tushuntirish:</p>
              <p className="max-w-[70ch] text-sm leading-relaxed text-text-secondary">{serverExplanation}</p>
            </div>
          ) : (
            <AIMentorBlock questionId={q.id} userAnswerIndex={isInput ? -1 : (selected ?? 0)} mode="explanation" />
          )}
        </div>
      )}

      <StepFooter back={back}>
        {phase === 'correct' && (
          <p role="status" className="text-sm font-semibold text-success-green">
            {secondTryMap[q.id] ? 'Toʻgʻri! (ikkinchi urinishda) Keyingi savolga oʻtilmoqda…' : 'Toʻgʻri! Keyingi savolga oʻtilmoqda…'}
          </p>
        )}
        {phase === 'answering' && (
          <button
            type="button"
            onClick={isInput ? handleCheckInput : handleCheckOption}
            disabled={checking || (isInput ? !inputValue.trim() : selected === null)}
            className={`${primaryAction} min-w-[11rem] px-7 py-3.5 text-base`}
          >
            {checking && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            Tekshirish
          </button>
        )}
        {phase === 'hint' && (
          <button type="button" onClick={retryQuestion} className={`${primaryAction} px-7 py-3.5 text-base`}>
            <RefreshCw className="h-4 w-4" aria-hidden /> Qayta urinish
          </button>
        )}
        {phase === 'explanation' && (
          <button type="button" onClick={goNext} className={`${primaryAction} px-7 py-3.5 text-base`}>
            Tushundim, davom etish <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        )}
      </StepFooter>
    </div>
  );
}
