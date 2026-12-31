import React, { useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronLeft } from 'lucide-react';
import { coursePath, ATTESTATSIYA_SLUG } from '../../lib/courses';
import { LessonStep, StepType, lessonStepsService } from '../../lib/lessonStepsService';
import { lessonExitNotes, type LessonSaveState } from '../../lib/exitNotes';
import { xpService } from '../../lib/xpService';
import { useAuth } from '../../contexts/AuthContext';
import { useCourseContext } from '../../contexts/CourseContext';
import { secondaryAction } from '../app/actionStyles';
import QuizStep from './QuizStep';
import LessonNotes from './LessonNotes';
import LessonMentor from '../mentor/LessonMentor';
import ExitConfirmDialog from '../app/ExitConfirmDialog';
import { TextStep, CommonMistakesStep, SummaryStep, VideoStep } from './StepComponents';

interface StepLessonProps {
  lessonId: string;
  lessonTitle: string;
  moduleTitle?: string;
  steps: LessonStep[];
  nextLessonHref: string | null;
  isLastLesson: boolean;
  lessonVideoUrl?: string | null;
}

const TYPE_LABEL: Record<StepType, string> = {
  text: 'Matn',
  quiz: 'Test',
  common_mistakes: 'Xatolar',
  summary: 'Xulosa',
  video: 'Video'
};

export default function StepLesson({
  lessonId,
  lessonTitle,
  steps,
  nextLessonHref,
  isLastLesson,
  lessonVideoUrl
}: StepLessonProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const course = useCourseContext();
  const params0 = useParams<{ slug: string }>();
  // The course this lesson belongs to — its real route id, never a default.
  const slug = course?.slug || params0.slug || ATTESTATSIYA_SLUG;
  const [params, setParams] = useSearchParams();

  const allStepIds = useMemo(() => steps.map((s) => s.id), [steps]);
  const [completed, setCompleted] = useState<Set<string>>(() => new Set(lessonStepsService.getCompletedStepIds(lessonId)));
  const [saveState, setSaveState] = useState<LessonSaveState>('idle');
  const [exitOpen, setExitOpen] = useState(false);
  const backButtonRef = useRef<HTMLButtonElement>(null);

  const firstIncompleteIndex = useMemo(() => {
    const idx = steps.findIndex((s) => !completed.has(s.id));
    return idx === -1 ? steps.length - 1 : idx;
  }, [steps, completed]);

  // A step is unlocked if every earlier step is completed (i.e. index <= first incomplete).
  const isUnlocked = (index: number) => index <= firstIncompleteIndex;

  const requestedStep = Number(params.get('step'));
  const initialIndex =
    Number.isFinite(requestedStep) && requestedStep >= 1 && requestedStep <= steps.length && isUnlocked(requestedStep - 1)
      ? requestedStep - 1
      : firstIncompleteIndex;

  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const current = steps[currentIndex];

  // Guard-free navigation core. Used for auto-advance after completing a step,
  // where the just-completed step has not yet propagated into `completed`/
  // `firstIncompleteIndex` (stale closure), so the unlock guard would wrongly
  // block the move. Stepper clicks go through `goToStep`, which keeps the guard.
  const navigateToStep = (index: number) => {
    if (index < 0 || index >= steps.length) return;
    setCurrentIndex(index);
    const next = new URLSearchParams(params);
    next.set('step', String(index + 1));
    setParams(next, { replace: true });
  };

  const goToStep = (index: number) => {
    if (!isUnlocked(index)) return;
    navigateToStep(index);
  };

  const handleStepComplete = (didComplete: boolean) => {
    // Advance immediately so a single click always moves forward. Persistence
    // and XP run in the background; markStepComplete reads localStorage (not
    // React state), so the once-only XP award survives even if we navigate away.
    if (didComplete && current) {
      setCompleted((prev) => new Set(prev).add(current.id));
      persistCompletion(current.id);
    }

    if (currentIndex + 1 < steps.length) {
      navigateToStep(currentIndex + 1);
    } else if (didComplete) {
      if (nextLessonHref) navigate(nextLessonHref);
      else navigate(coursePath(slug));
    }
  };

  const persistCompletion = async (stepId: string) => {
    let lessonCompleted = false;
    try {
      const res = await lessonStepsService.markStepComplete({
        userId: user?.id ?? null,
        lessonId,
        stepId,
        allStepIds,
      });
      lessonCompleted = res.lessonCompleted;
    } catch (e) {
      console.error('[lesson] markStepComplete failed:', e);
    }
    // Award XP once, the first time the lesson is fully completed.
    if (lessonCompleted && user) {
      try {
        await xpService.addXp(user.id, 'quiz_complete', 50, { lesson_id: lessonId });
      } catch (e) {
        console.error('[lesson] XP award failed:', e);
      }
    }
  };

  const completedCount = steps.filter((s) => completed.has(s.id)).length;

  // Closing the dialog keeps everything (selection, step, scroll) — the lesson never unmounts.
  const closeExit = () => {
    setExitOpen(false);
    backButtonRef.current?.focus({ preventScroll: true });
  };
  const leave = () => {
    setExitOpen(false);
    navigate(coursePath(slug));
  };

  const back = (
    <button
      type="button"
      onClick={() => goToStep(currentIndex - 1)}
      disabled={currentIndex === 0}
      className={`${secondaryAction} min-w-[9rem] py-3 text-base disabled:opacity-40`}
    >
      <ChevronLeft className="h-5 w-5" aria-hidden /> Oldingi
    </button>
  );

  const renderStep = () => {
    if (!current) return null;
    switch (current.step_type) {
      case 'quiz':
        // Keyed so a following quiz step starts fresh.
        return (
          <React.Fragment key={current.id}>
            <QuizStep step={current} onComplete={handleStepComplete} back={back} onSaveStateChange={setSaveState} />
          </React.Fragment>
        );
      case 'common_mistakes':
        return <CommonMistakesStep step={current} onComplete={handleStepComplete} back={back} />;
      case 'summary':
        return <SummaryStep step={current} onComplete={handleStepComplete} isLastLesson={isLastLesson} back={back} />;
      case 'video':
        return <VideoStep step={current} onComplete={handleStepComplete} videoUrl={lessonVideoUrl} back={back} />;
      default:
        return <TextStep step={current} onComplete={handleStepComplete} isFirstStep={currentIndex === 0} back={back} />;
    }
  };

  return (
    <div className="na-sans mx-auto w-full max-w-[1680px] px-4 pb-12 pt-5 sm:px-6 sm:pt-7 lg:w-[92%] lg:px-0">
      <button
        ref={backButtonRef}
        type="button"
        onClick={() => setExitOpen(true)}
        aria-haspopup="dialog"
        className="-ml-2 inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-[15px] font-bold text-link transition-colors hover:bg-progress-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-progress/30"
      >
        <ArrowLeft className="h-5 w-5" aria-hidden /> Kurs bosh sahifasiga qaytish
      </button>

      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h1 className="min-w-0 text-2xl font-display font-bold leading-tight text-text-primary sm:text-3xl">{lessonTitle}</h1>
        <p className="shrink-0 text-base text-text-primary sm:text-lg">
          <span className="font-extrabold text-progress-strong tabular-nums">
            {currentIndex + 1} / {steps.length}
          </span>
          -qadam
          <span className="sr-only">, bajarilgan: {completedCount}</span>
        </p>
      </div>

      {/* Compact step progress: done = deep teal, current = light teal, rest = track.
          Done and current steps stay clickable; later steps stay locked. */}
      <ol aria-label="Dars qadamlari" className="mt-4 flex gap-1.5 sm:gap-2.5">
        {steps.map((s, idx) => {
          const isDone = completed.has(s.id);
          const isCurrent = idx === currentIndex;
          const locked = !isUnlocked(idx);
          const state = isCurrent ? 'joriy' : isDone ? 'bajarilgan' : locked ? 'yopiq' : 'ochiq';
          const bar = isCurrent ? 'stitch bg-zar' : isDone ? 'stitch bg-progress' : 'bg-progress-track';
          return (
            <li key={s.id} className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => goToStep(idx)}
                disabled={locked}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`${idx + 1}-qadam, ${TYPE_LABEL[s.step_type]}: ${state}`}
                className="group block w-full rounded-sm py-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-progress/30 disabled:cursor-not-allowed"
              >
                <span
                  className={`block h-2.5 transition-[background-color,transform] duration-200 ${bar} ${
                    locked ? '' : 'group-hover:scale-y-150'
                  }`}
                />
              </button>
            </li>
          );
        })}
      </ol>

      <section
        aria-label={current ? `${currentIndex + 1}-qadam: ${TYPE_LABEL[current.step_type]}` : undefined}
        className="mt-5 rounded-lg border border-border-card bg-surface px-5 py-7 shadow-[0_1px_2px_rgba(43,6,20,0.04),0_12px_32px_-16px_rgba(43,6,20,0.18)] sm:mt-7 sm:px-8 sm:py-9 lg:px-10"
      >
        {renderStep()}
        {/* End-of-lesson konspekt — appears on the final step regardless of its type. */}
        {currentIndex === steps.length - 1 && (
          <div className="mt-10 w-full border-t border-border-card pt-10">
            <LessonNotes lessonId={lessonId} />
          </div>
        )}
      </section>

      {/* Not on quiz steps: there the mentor helps through hints, one per wrong try. */}
      {course && current && current.step_type !== 'quiz' && (
        <LessonMentor slug={slug} courseId={course.courseId} lessonId={lessonId} />
      )}

      <ExitConfirmDialog
        open={exitOpen}
        title="Darsdan chiqasizmi?"
        notes={lessonExitNotes(saveState)}
        onStay={closeExit}
        onDismiss={closeExit}
        onLeave={leave}
      />
    </div>
  );
}
