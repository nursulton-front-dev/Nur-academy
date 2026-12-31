import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Clock,
  AlertTriangle,
  LogOut,
  CheckCircle2,
  List,
  X,
  Check
} from 'lucide-react';
import { mockExams, completeTestOrExam } from '../data/attestatsiyaMocks';
import { coursePath, fetchCourseBySlug, CourseMeta, GEOGRAFIYA_SLUG } from '../lib/courses';
import { ExamLimitError, attestatsiyaService, ExamQuestion } from '../lib/attestatsiyaService';
import { useAuth } from '../contexts/AuthContext';
import { xpService } from '../lib/xpService';
import TestExitGuard from '../components/TestExitGuard';
import { useFullscreenGuard } from '../hooks/useFullscreenGuard';
import FullscreenPauseOverlay from '../components/FullscreenPauseOverlay';
import ExitConfirmDialog from '../components/app/ExitConfirmDialog';
import { primaryAction, secondaryAction } from '../components/app/actionStyles';
import { examExitNotes } from '../lib/exitNotes';

/* ───────────────────── Sub-components ───────────────────── */

interface ConfirmModalProps {
  title: string;
  description: string;
  onCancel: () => void;
  onConfirm: () => void;
  confirmText: string;
  confirmBtnStyle?: string;
  stats?: { answered: number; unanswered: number; flagged: number };
}

function CustomExamModal({
  title,
  description,
  onCancel,
  onConfirm,
  confirmText,
  confirmBtnStyle = "bg-accent-blue hover:bg-accent-hover text-accent-ink",
  stats
}: ConfirmModalProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-baxmal-deep/70 backdrop-blur-xs animate-fadeIn">
      <div className="bg-surface border border-border-card rounded-lg max-w-md w-full p-6 sm:p-7 shadow-[0_24px_60px_-20px_rgba(43,6,20,0.55)] space-y-5 text-left transition-colors duration-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-md tint-accent-blue flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-accent-blue" />
          </div>
          <div>
            <h4 className="font-display font-bold text-base sm:text-lg text-text-primary">{title}</h4>
            <p className="text-xs text-text-secondary">Yakunlangandan so‘ng javoblarni o‘zgartirib bo‘lmaydi</p>
          </div>
        </div>

        <p className="text-sm text-text-secondary leading-relaxed">{description}</p>

        {stats && (
          <div className="bg-primary-bg p-3.5 rounded-md border border-border-card grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-xs font-semibold text-text-secondary">Javob berilgan</p>
              <p className="text-lg font-display font-bold text-success-green">{stats.answered}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-text-secondary">Javob berilmagan</p>
              <p className="text-lg font-display font-bold text-text-secondary">{stats.unanswered}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-text-secondary">Belgilangan</p>
              <p className="text-lg font-display font-bold text-warning-amber">{stats.flagged}</p>
            </div>
          </div>
        )}

        <div className="flex space-x-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 border border-border-strong hover:bg-surface-hover text-text-primary py-3 rounded-md text-sm font-bold transition-colors cursor-pointer"
          >
            Bekor qilish
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`flex-1 py-3 rounded-md text-sm font-bold transition-all cursor-pointer ${confirmBtnStyle}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────── Constants ───────────────────── */

const MINUTES_PER_QUESTION = 1.5; // 15q → ~23 min, 20q → 30 min, 50q → 75 min
/** Options longer than this use one column so the text never gets cramped. */
const SHORT_OPTION_MAX = 48;

/* ───────────────────── Main Component ───────────────────── */

export default function AttestatsiyaExam() {
  const { id, slug = 'attestatsiya' } = useParams<{ id: string; slug: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const exam = mockExams.find(e => e.id === id) || { title: "Attestatsiya Mock Imtihoni" };

  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [course, setCourse] = useState<CourseMeta | null>(null);
  const [attemptId, setAttemptId] = useState<string>('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<{ [questionId: string]: number | string }>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<string>>(new Set());
  const [visitedQuestions, setVisitedQuestions] = useState<Set<string>>(new Set<string>());
  const [timeLeft, setTimeLeft] = useState(0);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  // "Kurs bosh sahifasiga qaytish" → confirm dialog; `leaving` lifts the navigation guard.
  const [exitOpen, setExitOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const backButtonRef = useRef<HTMLButtonElement>(null);

  // 'loading' → questions fetch; 'warning' → pre-exam screen; 'running' → exam; 'finishing' → saving
  const [phase, setPhase] = useState<'loading' | 'warning' | 'running' | 'finishing'>('loading');
  const [finished, setFinished] = useState(false);
  const [startError, setStartError] = useState<{ limit: boolean; message: string } | null>(null);

  useEffect(() => {
    async function loadData() {
      if (!id) return;
      try {
        const [response, courseMeta] = await Promise.all([
          attestatsiyaService.getExamQuestions(id, user?.id, slug),
          fetchCourseBySlug(slug)
        ]);
        setQuestions(response.questions);
        setAttemptId(response.attempt_id);
        setCourse(courseMeta);
        const savedAnswers = localStorage.getItem(`answers_${response.attempt_id}`);
        if (savedAnswers) setUserAnswers(JSON.parse(savedAnswers));

        // Real mock (A/B/C) = 90 min, Oddiy mock (O1-O4) = 45 min, Topic tests proportional, Informatika = 120m
        let examMinutes = 120;
        if (slug === GEOGRAFIYA_SLUG || ['A', 'B', 'C', 'O1', 'O2', 'O3', 'O4'].includes(id || '')) {
          examMinutes = ['O1', 'O2', 'O3', 'O4'].includes(id || '') ? 45 : 90;
        } else if (id?.startsWith('t')) {
          examMinutes = Math.round(response.questions.length * MINUTES_PER_QUESTION);
        } else {
          examMinutes = courseMeta?.exam_duration_minutes ?? 120;
        }

        setTimeLeft(examMinutes * 60);
        setPhase('warning');
      } catch (err) {
        // Limit or server refusal: say so instead of an exam that could never be graded.
        setStartError({ limit: err instanceof ExamLimitError, message: err instanceof Error ? err.message : 'Imtihonni boshlab bo‘lmadi.' });
        setPhase('warning');
      }
    }
    loadData();
  }, [id, slug]);

  useEffect(() => {
    if (questions.length > 0 && questions[currentQuestionIndex]) {
      const qId = questions[currentQuestionIndex].id;
      setVisitedQuestions(prev => {
        if (prev.has(qId)) return prev;
        const next = new Set(prev);
        next.add(qId);
        return next;
      });
    }
  }, [currentQuestionIndex, questions]);

  const TIMER_NOTICE_KEY = 'nur_timer_120_notice_seen';
  const [showTimerNotice, setShowTimerNotice] = useState(() => !localStorage.getItem(TIMER_NOTICE_KEY));

  const handleStart = () => {
    localStorage.setItem(TIMER_NOTICE_KEY, 'true');
    setShowTimerNotice(false);
    document.documentElement.requestFullscreen?.().catch(() => {});
    setPhase('running');
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentQuestion = questions[currentQuestionIndex];
  const isInputQuestion = currentQuestion?.question_type === 'input';
  const currentAnswer = currentQuestion ? userAnswers[currentQuestion.id] : undefined;
  const selectedOption = typeof currentAnswer === 'number' ? currentAnswer : undefined;

  const persistAnswer = async (value: number | string) => {
    if (!currentQuestion || !attemptId) return;
    setUserAnswers(prev => ({ ...prev, [currentQuestion.id]: value }));
    try {
      await attestatsiyaService.submitExamAnswer(attemptId, currentQuestion.id, value);
    } catch (err) {
      console.error("Failed to submit answer", err);
    }
  };

  const handleSelectOption = (optionIndex: number) => {
    if (isInputQuestion) return;
    persistAnswer(optionIndex);
  };

  const handleInputAnswer = (value: string) => {
    persistAnswer(value);
  };

  const handleNext = useCallback(() => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  }, [currentQuestionIndex, questions.length]);

  const handlePrev = useCallback(() => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  }, [currentQuestionIndex]);

  const toggleFlag = () => {
    if (!currentQuestion) return;
    setFlaggedQuestions(prev => {
      const next = new Set(prev);
      if (next.has(currentQuestion.id)) next.delete(currentQuestion.id);
      else next.add(currentQuestion.id);
      return next;
    });
  };

  const handleFinishExam = async () => {
    if (!attemptId) return;
    try {
      setPhase('finishing');
      setShowSubmitModal(false);
      setFinished(true);
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
      const res = await attestatsiyaService.finishExam(attemptId, user?.id ?? undefined);
      if (res && res.score !== undefined) {
        completeTestOrExam(id || '', res.score);
        if (user) {
          const correctCount = Object.values(res.domain_scores || {}).reduce(
            (acc, d) => acc + (d?.correct || 0), 0
          );
          const isMock = !(id || '').startsWith('t');
          await xpService.recordTestCompletion(user.id, { correctCount, isMock, scorePercent: res.score });
        }
      }
      navigate(coursePath(slug, `imtihon/${id}/natija?attempt_id=${attemptId}`));
    } catch (err) {
      console.error("Failed to finish exam", err);
      setPhase('running');
    }
  };

  // Fullscreen guard: pause on exit, auto-finish (with save) after MAX exits.
  const { paused, exitCount, maxExits, terminated, resume } = useFullscreenGuard({
    active: phase === 'running' && !finished,
    onLimitReached: handleFinishExam,
  });

  // Countdown — frozen while paused (out of fullscreen).
  useEffect(() => {
    if (phase !== 'running' || paused || terminated) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(timer); handleFinishExam(); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, paused, terminated]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (exitOpen || showSubmitModal || mobileNavOpen) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') { e.preventDefault(); handleNext(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); handlePrev(); }
      if (['a', 'A'].includes(e.key) && currentQuestion?.options[0]) handleSelectOption(0);
      if (['b', 'B'].includes(e.key) && currentQuestion?.options[1]) handleSelectOption(1);
      if (['c', 'C'].includes(e.key) && currentQuestion?.options[2]) handleSelectOption(2);
      if (['d', 'D'].includes(e.key) && currentQuestion?.options[3]) handleSelectOption(3);
      if (['f', 'F'].includes(e.key)) { e.preventDefault(); toggleFlag(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleNext, handlePrev, currentQuestion, attemptId, exitOpen, showSubmitModal, mobileNavOpen]);

  // Closing keeps the same question and answer; leaving abandons the attempt (not graded).
  const closeExit = () => {
    setExitOpen(false);
    backButtonRef.current?.focus({ preventScroll: true });
  };
  const leaveExam = () => {
    setExitOpen(false);
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    setLeaving(true);
  };
  useEffect(() => {
    if (leaving) navigate(coursePath(slug));
  }, [leaving, navigate, slug]);

  const isAnswerGiven = (v: number | string | undefined) => v !== undefined && v !== '';
  const answeredCount = questions.reduce((acc, q) => acc + (isAnswerGiven(userAnswers[q.id]) ? 1 : 0), 0);
  const flaggedCount = flaggedQuestions.size;
  const remainingCount = questions.length - answeredCount;
  const isTimeCritical = timeLeft < 600;
  const examAnsweredPercent = Math.round((answeredCount / (questions.length || 1)) * 100);
  const isFlagged = currentQuestion ? flaggedQuestions.has(currentQuestion.id) : false;

  const centered = (children: React.ReactNode) => (
    <div className="flex min-h-full items-center justify-center naqsh p-4">{children}</div>
  );

  if (startError) {
    return (
      <div role="alert" className="max-w-xl mx-auto my-16 rounded-lg border border-border-card bg-surface p-6 space-y-3 text-left" data-testid="exam-start-error">
        <h1 className="text-xl font-display font-bold text-text-primary">{startError.limit ? 'Urinishlar limiti tugadi' : 'Imtihonni boshlab bo‘lmadi'}</h1>
        <p className="text-sm text-text-secondary">{startError.message}</p>
        <div className="flex flex-wrap gap-2">
          {startError.limit && (
            <Link to={coursePath(slug, 'obuna')} className="rounded-md bg-cta px-4 py-2.5 text-sm font-bold text-cta-ink">Pro tarif haqida</Link>
          )}
          <Link to={coursePath(slug, 'imtihon')} className="rounded-md border border-border-card px-4 py-2.5 text-sm font-bold text-text-primary">Imtihonlar ro‘yxati</Link>
        </div>
      </div>
    );
  }

  if (phase === 'loading') {
    return centered(
      <div className="space-y-3 text-center" role="status">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-3 border-accent-blue border-t-transparent" />
        <p className="text-sm font-bold text-text-secondary">Savollar yuklanmoqda...</p>
      </div>
    );
  }

  if (phase === 'finishing') {
    return centered(
      <div className="space-y-3 text-center" role="status">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-3 border-emerald-500 border-t-transparent" />
        <p className="text-sm font-bold text-text-secondary">Natijalar saqlanmoqda...</p>
      </div>
    );
  }

  if (phase === 'warning') {
    const isTopicTest = Boolean(id?.startsWith('t'));
    const examMinutes = timeLeft > 0
      ? Math.round(timeLeft / 60)
      : isTopicTest
        ? Math.ceil(questions.length * MINUTES_PER_QUESTION)
        : (course?.exam_duration_minutes ?? 120);

    return centered(
      <div className="na-sans w-full max-w-lg space-y-6 rounded-lg border border-border-card bg-surface p-6 text-left shadow-xl sm:p-8">
        <button
          type="button"
          onClick={() => navigate(coursePath(slug))}
          className="-ml-2 inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-[15px] font-bold text-link hover:bg-progress-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-progress/30"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden /> Kurs bosh sahifasiga qaytish
        </button>
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md tint-cta">
            <AlertTriangle className="h-5 w-5 text-warning-amber" aria-hidden />
          </div>
          <div>
            <h1 className="text-xl font-display font-bold text-text-primary">Imtihon boshlashdan oldin</h1>
            <p className="mt-0.5 text-sm text-text-secondary">{exam.title}</p>
          </div>
        </div>

        <ul className="space-y-3 text-sm text-text-secondary">
          <li className="flex items-start gap-2.5">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent-blue" aria-hidden />
            <span>Imtihon vaqti — <strong className="text-text-primary">{examMinutes} daqiqa</strong> ({questions.length} ta savol)</span>
          </li>
          <li className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning-amber" aria-hidden />
            <span>Sahifani <strong className="text-text-primary">yopmang</strong> yoki boshqa ilovaga o‘tmang — vaqt to‘xtamaydi</span>
          </li>
          <li className="flex items-start gap-2.5">
            <LogOut className="mt-0.5 h-4 w-4 shrink-0 rotate-180 text-text-secondary" aria-hidden />
            <span>Imtihon qulaylik uchun <strong className="text-text-primary">to‘liq ekran</strong> rejimida o‘tkaziladi</span>
          </li>
        </ul>

        {showTimerNotice && (
          <div className="flex items-center justify-between rounded-md border border-accent-blue/20 tint-accent-blue p-3 text-xs text-text-primary">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-accent-blue" aria-hidden />
              <span>Imtihon vaqti <strong>{examMinutes} daqiqa</strong> qilib belgilandi</span>
            </div>
            <button
              type="button"
              onClick={() => {
                localStorage.setItem(TIMER_NOTICE_KEY, 'true');
                setShowTimerNotice(false);
              }}
              className="cursor-pointer px-1.5 py-0.5 font-bold text-text-secondary hover:text-text-primary"
              aria-label="Eslatmani yopish"
            >
              ✕
            </button>
          </div>
        )}

        <button type="button" onClick={handleStart} className={`${primaryAction} w-full py-3.5 text-base`}>
          Imtihonni boshlash
        </button>
      </div>
    );
  }

  if (!currentQuestion) {
    return centered(
      <div className="space-y-3 text-center" role="status">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-3 border-accent-blue border-t-transparent" />
        <p className="text-sm font-bold text-text-secondary">Savollar yuklanmoqda...</p>
      </div>
    );
  }

  const isLast = currentQuestionIndex === questions.length - 1;
  const twoColumns = currentQuestion.options.every((o) => o.length <= SHORT_OPTION_MAX);
  const navGrid = (onPick?: () => void) => (
    <div className="grid grid-cols-6 gap-2 sm:grid-cols-8 [&>button]:aspect-square">
      {questions.map((q, idx) => {
        const isCurrent = currentQuestionIndex === idx;
        const isAnswered = isAnswerGiven(userAnswers[q.id]);
        const isFl = flaggedQuestions.has(q.id);
        let btnStyle = 'bg-surface text-text-secondary border-border-card hover:bg-surface-hover';
        if (isCurrent) btnStyle = 'bg-accent-blue text-accent-ink border-accent-blue font-bold ring-2 ring-accent-blue/30';
        else if (isFl) btnStyle = 'tint-cta text-text-primary border-cta/50 font-semibold';
        else if (isAnswered) btnStyle = 'tint-success-green text-success-green border-success-green/30 font-semibold';
        return (
          <button
            key={q.id}
            type="button"
            onClick={() => {
              setCurrentQuestionIndex(idx);
              onPick?.();
            }}
            aria-current={isCurrent ? 'step' : undefined}
            aria-label={`Savol ${idx + 1}${isAnswered ? ', javob berilgan' : ''}${isFl ? ', belgilangan' : ''}`}
            className={`flex items-center justify-center rounded-lg border text-xs transition-colors ${btnStyle}`}
          >
            {idx + 1}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="na-sans flex h-full select-none flex-col naqsh overflow-hidden">
      <TestExitGuard when={!finished && !leaving} />

      {/* Fullscreen pause / auto-finish overlay */}
      {(paused || terminated) && (
        <FullscreenPauseOverlay
          label="Imtihon"
          exitCount={exitCount}
          maxExits={maxExits}
          terminated={terminated}
          onResume={resume}
        />
      )}

      {/* ── Test toolbar: back to the course, timer, question navigator, finish ── */}
      <div className="shrink-0 border-b border-border-card bg-surface">
        <div className="mx-auto flex w-full max-w-[1680px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5 sm:px-6 lg:w-[92%] lg:px-0">
          <button
            ref={backButtonRef}
            type="button"
            onClick={() => setExitOpen(true)}
            aria-haspopup="dialog"
            className="-ml-2 inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-[15px] font-bold text-link hover:bg-progress-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-progress/30"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden /> Kurs bosh sahifasiga qaytish
          </button>
          <div className="flex items-center gap-2">
            <span
              role="timer"
              aria-label={`Qolgan vaqt ${formatTime(timeLeft)}`}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2 tabular-nums text-sm font-extrabold tabular-nums ${
                isTimeCritical ? 'border-error-red/40 bg-error-soft text-error-red' : 'border-border-card bg-surface text-text-primary'
              }`}
            >
              <Clock className="h-4 w-4" aria-hidden />
              {formatTime(timeLeft)}
            </span>
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-haspopup="dialog"
              aria-label={`Savollar navigatori: ${answeredCount} ta javob, ${questions.length} ta savol`}
              className="inline-flex items-center gap-1.5 rounded-md border border-border-card bg-surface px-3 py-2 text-sm font-bold text-text-primary hover:bg-surface-hover"
            >
              <List className="h-4 w-4 text-accent-blue" aria-hidden />
              <span className="tabular-nums">{answeredCount}/{questions.length}</span>
            </button>
            <button type="button" onClick={() => setShowSubmitModal(true)} className={`${secondaryAction} py-2`}>
              <CheckCircle2 className="h-4 w-4" aria-hidden /> Yakunlash
            </button>
          </div>
        </div>
      </div>

      {/* ── Task block: full width, centred ── */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <section
          aria-label={exam.title}
          className="mx-auto my-4 flex w-[calc(100%-2rem)] max-w-[1680px] flex-col rounded-lg border border-border-card bg-surface px-5 py-6 shadow-[0_1px_2px_rgba(43,6,20,0.04),0_12px_32px_-16px_rgba(6,73,71,0.18)] sm:my-6 sm:w-[calc(100%-3rem)] sm:px-8 sm:py-8 lg:w-[92%] lg:px-10"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-card pb-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-text-secondary">{exam.title}</p>
              <p className="mt-1 text-base font-bold text-warning-amber">
                Savol {currentQuestionIndex + 1} / {questions.length}
              </p>
              <div className="mt-2 h-1.5 w-40 overflow-hidden bg-progress-track sm:w-64" aria-hidden>
                <div className="h-full stitch bg-progress transition-all duration-200" style={{ width: `${examAnsweredPercent}%` }} />
              </div>
            </div>
            <button
              type="button"
              onClick={toggleFlag}
              aria-pressed={isFlagged}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-sm font-bold transition-colors ${
                isFlagged ? 'border-cta/50 tint-cta text-text-primary' : 'border-border-card bg-surface text-text-secondary hover:bg-surface-hover'
              }`}
            >
              <Bookmark className="h-4 w-4" fill={isFlagged ? 'currentColor' : 'none'} aria-hidden />
              {isFlagged ? 'Belgilangan' : 'Belgilash'}
            </button>
          </div>

          <h2 className="mt-6 text-xl font-display font-bold leading-snug text-text-primary sm:text-2xl lg:text-[1.75rem]">
            {currentQuestion.text}
          </h2>

          {isInputQuestion ? (
            <div className="mt-6 max-w-2xl space-y-2">
              <label htmlFor="exam-input-answer" className="text-sm font-semibold text-text-secondary">
                Javobingizni kiriting
              </label>
              <input
                id="exam-input-answer"
                type="text"
                inputMode="text"
                autoComplete="off"
                value={typeof currentAnswer === 'string' ? currentAnswer : ''}
                onChange={(e) => handleInputAnswer(e.target.value)}
                placeholder="Javobni shu yerga yozing..."
                className="w-full rounded-md border-2 border-border-strong bg-surface px-4 py-3.5 text-base text-text-primary transition-colors focus:border-progress focus:outline-none focus:ring-4 focus:ring-progress/20"
              />
            </div>
          ) : (
            <div className={`mt-6 grid grid-cols-1 gap-3 sm:gap-4 ${twoColumns ? 'md:grid-cols-2' : ''}`}>
              {currentQuestion.options.map((option, idx) => {
                const isSelected = selectedOption === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    aria-pressed={isSelected}
                    data-answer-option
                    className={`group flex min-h-[64px] w-full items-center gap-4 rounded-lg border-2 px-5 py-3.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-progress/30 ${
                      isSelected ? 'border-progress bg-progress-soft' : 'border-border-card bg-surface hover:border-progress/60 hover:bg-progress-soft/40'
                    }`}
                  >
                    <span aria-hidden className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 bg-surface ${isSelected ? 'border-progress' : 'border-text-muted'}`}>
                      {isSelected && <span className="h-3 w-3 rounded-full bg-progress" />}
                    </span>
                    <span aria-hidden className="w-5 shrink-0 text-lg font-bold text-text-primary">{String.fromCharCode(65 + idx)}</span>
                    <span aria-hidden className="h-8 w-px shrink-0 bg-border-strong" />
                    <span className={`min-w-0 flex-1 break-words text-base leading-snug text-text-primary sm:text-[17px] ${isSelected ? 'font-semibold' : 'font-medium'}`}>
                      <span className="sr-only">{String.fromCharCode(65 + idx)}. </span>
                      {option}
                      {isSelected && <span className="sr-only"> (tanlangan)</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* ── Action row: Oldingi | keyboard hints | Keyingi / Yakunlash ── */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border-card pt-5">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentQuestionIndex === 0}
              className={`${secondaryAction} min-w-[8rem] py-3 text-base disabled:opacity-40`}
            >
              <ChevronLeft className="h-5 w-5" aria-hidden /> Oldingi
            </button>
            <p className="hidden items-center gap-1.5 text-xs text-text-secondary md:flex">
              {['A', 'B', 'C', 'D'].map((k) => (
                <kbd key={k} className="rounded border border-border-card bg-surface-muted px-1.5 py-0.5 font-mono text-xs font-bold">{k}</kbd>
              ))}
              <span>javob</span>
              <span aria-hidden className="mx-1">·</span>
              <kbd className="rounded border border-border-card bg-surface-muted px-1.5 py-0.5 font-mono text-xs font-bold">F</kbd>
              <span>belgilash</span>
            </p>
            <button
              type="button"
              onClick={() => (isLast ? setShowSubmitModal(true) : handleNext())}
              className={`${primaryAction} min-w-[10rem] px-7 py-3 text-base`}
            >
              {isLast ? 'Yakunlash' : 'Keyingi'}
              {!isLast && <ChevronRight className="h-5 w-5" aria-hidden />}
            </button>
          </div>
        </section>
      </div>

      {/* ── Question navigator (all widths) ── */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-[80] flex justify-end bg-baxmal-deep/70" onClick={() => setMobileNavOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="exam-nav-title"
            className="flex h-full w-full max-w-sm flex-col border-l border-border-card bg-surface p-5 shadow-[0_24px_60px_-20px_rgba(43,6,20,0.55)]"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => { if (e.key === 'Escape') setMobileNavOpen(false); }}
          >
            <div className="mb-4 flex items-center justify-between border-b border-border-card pb-3">
              <h3 id="exam-nav-title" className="text-base font-extrabold text-text-primary">Savollar ({questions.length})</h3>
              <button
                type="button"
                autoFocus
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg p-1.5 text-text-secondary hover:bg-surface-hover"
                aria-label="Yopish"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <dl className="mb-4 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-md bg-surface-muted p-2"><dt className="font-bold text-text-secondary">Javob</dt><dd className="text-base font-extrabold text-success-green">{answeredCount}</dd></div>
              <div className="rounded-md bg-surface-muted p-2"><dt className="font-bold text-text-secondary">Belgi</dt><dd className="text-base font-extrabold text-text-primary">{flaggedCount}</dd></div>
              <div className="rounded-md bg-surface-muted p-2"><dt className="font-bold text-text-secondary">Qolgan</dt><dd className="text-base font-extrabold text-text-primary">{remainingCount}</dd></div>
            </dl>
            <div className="flex-1 overflow-y-auto pr-1">{navGrid(() => setMobileNavOpen(false))}</div>
            <div className="mt-4 border-t border-border-card pt-4">
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  setShowSubmitModal(true);
                }}
                className={`${primaryAction} w-full`}
              >
                Imtihonni yakunlash
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── CONFIRM SUBMIT MODAL ── */}
      {showSubmitModal && (
        <CustomExamModal
          title="Imtihonni yakunlash"
          description="Barcha javoblaringiz saqlanadi va test natijasi hisoblanadi. Yakunlaysizmi?"
          confirmText="Ha, yakunlash"
          confirmBtnStyle="bg-cta hover:bg-cta-hover text-cta-ink"
          onCancel={() => setShowSubmitModal(false)}
          onConfirm={handleFinishExam}
          stats={{ answered: answeredCount, unanswered: remainingCount, flagged: flaggedCount }}
        />
      )}

      <ExitConfirmDialog
        open={exitOpen}
        title="Testdan chiqasizmi?"
        notes={examExitNotes(answeredCount, questions.length)}
        onStay={closeExit}
        onDismiss={closeExit}
        onLeave={leaveExam}
      />
    </div>
  );
}
