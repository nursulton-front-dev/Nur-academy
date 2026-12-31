import React, { useEffect, useState } from 'react';
import { Flame, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCourseContext } from '../contexts/CourseContext';
import { useCampaign } from '../hooks/useCampaign';
import CampaignBanner from '../components/CampaignBanner';
import FeedbackModal from '../components/FeedbackModal';
import { xpService } from '../lib/xpService';
import { GEOGRAFIYA_SLUG } from '../lib/courses';
import { startOfWeek } from '../lib/courseSummary';
import { resolveSubject } from '../lib/subjects';
import { fetchLessonsCompletedSince } from '../lib/weeklyProgress';
import { WEEKLY_LESSON_GOAL } from '../lib/platform';
import { primaryAction } from '../components/app/actionStyles';
import CourseBanner from '../components/dashboard/CourseBanner';
import NextLessonCard from '../components/dashboard/NextLessonCard';
import ProgressGoalPanel from '../components/dashboard/ProgressGoalPanel';
import ModulesSection from '../components/dashboard/ModulesSection';
import AIMentorRecommendationCard from '../components/dashboard/AIMentorRecommendationCard';
import GeografiyaDashboardView from '../components/geografiya/GeografiyaDashboardView';
import PackageCGate from '../components/geografiya/packageC/PackageCGate';

/** Course home ("Bosh sahifa") under /kurs/:slug. */
export default function Dashboard() {
  const course = useCourseContext();
  // Geografiya has its own staged view; branch before any course hooks run.
  if (course?.slug === GEOGRAFIYA_SLUG) return <PackageCGate><GeografiyaDashboardView /></PackageCGate>;
  return <CourseHome />;
}

/** undefined = failed to load; null = loading. */
function useWeeklyLessons(userId: string | undefined): number | null | undefined {
  const [value, setValue] = useState<number | null | undefined>(null);
  useEffect(() => {
    if (!userId) {
      setValue(0);
      return;
    }
    let active = true;
    setValue(null);
    fetchLessonsCompletedSince(userId, startOfWeek())
      .then((count) => active && setValue(count))
      .catch((err: unknown) => {
        console.error('[dashboard] weekly progress failed:', err);
        if (active) setValue(undefined);
      });
    return () => {
      active = false;
    };
  }, [userId]);
  return value;
}

function useStreakNudge(userId: string | undefined): number {
  const [streakAtRisk, setStreakAtRisk] = useState(0);
  useEffect(() => {
    if (!userId) return;
    let active = true;
    Promise.all([xpService.getProfile(userId), xpService.hasActivityToday(userId)])
      .then(([profile, today]) => {
        const streak = profile?.streak_days ?? 0;
        if (active) setStreakAtRisk(streak >= 3 && !today ? streak : 0);
      })
      .catch((err: unknown) => console.error('[dashboard] streak check failed:', err));
    return () => {
      active = false;
    };
  }, [userId]);
  return streakAtRisk;
}

function CourseHome() {
  const { user } = useAuth();
  const course = useCourseContext();
  const { campaign } = useCampaign();
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const weeklyDone = useWeeklyLessons(user?.id);
  const streakAtRisk = useStreakNudge(user?.id);

  if (!course || course.loading) {
    return (
      <div className="na-sans px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5" aria-busy="true" aria-label="Kurs yuklanmoqda">
        <div className="h-36 rounded-lg bg-surface-hover animate-pulse" />
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="h-56 rounded-lg bg-surface-hover animate-pulse" />
          <div className="h-56 rounded-lg bg-surface-hover animate-pulse" />
        </div>
      </div>
    );
  }

  if (course.error || !course.modules || !course.summary) {
    return (
      <div role="alert" className="na-sans mx-auto w-full max-w-md px-4 py-16 text-center space-y-3">
        <p className="text-lg font-extrabold text-text-primary">Kursni yuklab boʻlmadi</p>
        <p className="text-sm text-text-secondary">{course.error ?? 'Kurs maʼlumotlari topilmadi.'}</p>
        <button type="button" onClick={course.reload} className={primaryAction}>
          <RefreshCw className="w-4 h-4" aria-hidden /> Qayta urinish
        </button>
      </div>
    );
  }

  const { slug, courseId, title, modules, summary } = course;
  const subject = resolveSubject({ id: courseId, slug, title });

  return (
    <div className="na-sans">
      <CourseBanner subject={subject} title={title} moduleCount={summary.moduleCount} lessonCount={summary.totalLessons}>
        <NextLessonCard
          slug={slug}
          nextLesson={summary.nextLesson}
          completedLessons={summary.completedLessons}
          isFinished={summary.isFinished}
        />
      </CourseBanner>

      <div className="mx-auto w-full max-w-[1280px] space-y-6 px-4 pb-14 pt-7 sm:px-6 lg:px-8">
        {campaign && user && (
          <CampaignBanner campaign={campaign} onCtaClick={() => setShowFeedbackModal(true)} />
        )}
        {showFeedbackModal && campaign && (
          <FeedbackModal campaign={campaign} courseId={courseId || null} onClose={() => setShowFeedbackModal(false)} />
        )}

        {streakAtRisk > 0 && (
          <div className="flex items-center gap-3 border-l-4 border-zar bg-surface px-4 py-3">
            <Flame className="h-5 w-5 shrink-0 text-anor dark:text-zar" aria-hidden />
            <p className="text-[15px] font-semibold text-text-primary">
              {streakAtRisk} kunlik seriyangiz uzilishi mumkin — bugun kamida bitta dars yoki test bajaring.
            </p>
          </div>
        )}

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <ModulesSection slug={slug} modules={modules} />
          <div className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-5">
            <ProgressGoalPanel
              percent={summary.percent}
              completedLessons={summary.completedLessons}
              totalLessons={summary.totalLessons}
              weeklyDone={weeklyDone}
              weeklyGoal={WEEKLY_LESSON_GOAL}
            />
            <AIMentorRecommendationCard slug={slug} courseId={courseId} currentLessonId={summary.nextLesson?.lesson.id} />
          </div>
        </div>
      </div>
    </div>
  );
}
