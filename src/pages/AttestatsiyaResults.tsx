import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Target, AlertTriangle, BookOpen, ArrowRight, Brain, Clock, BarChart3, LogIn, UserPlus, RefreshCw,
  FileText, Zap, Flame, Award, PlayCircle, FileCheck2, CalendarDays, FileSearch,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCourseContext } from '../contexts/CourseContext';
import { diagnosticService, type DomainResult, attemptToDomainResults } from '../lib/diagnosticService';
import { enrollmentService } from '../lib/enrollmentService';
import { learningEngineService } from '../lib/learningEngine';
import { domainLabel } from '../lib/domains';
import { coursePath } from '../lib/courses';
import { fetchServerCompletedExams, getCompletedExams, mergeCompletedExams, type CompletedExams } from '../lib/examHistory';
import { mockTopicTests } from '../data/attestatsiyaMocks';
import { useXpProfile } from '../hooks/useXpProfile';
import { primaryAction, secondaryAction } from '../components/app/actionStyles';
import { ScoreRing, Panel, MetricRow, AchievementGrid, buildAchievements, StatStrip } from '../components/results/ResultsBlocks';
import { authHref } from '../lib/authRedirect';

const FETCH_TIMEOUT_MS = 10000;

type LoadStatus = 'loading' | 'guest' | 'error' | 'ready';

interface DiagnosticData {
  score: number | null;
  goal: number | null;
  domains: DomainResult[];
  /** Graded attempts stored on the server (survive sign-out / another device). */
  serverExams: CompletedExams;
}

const NO_EXAMS: CompletedExams = { topicTestIds: [], mockExamIds: [] };

/** Latest diagnostic + goal for this course. Lesson counts come from CourseContext. */
function useDiagnosticData(courseId: string) {
  const { user, loading: authLoading } = useAuth();
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [data, setData] = useState<DiagnosticData>({ score: null, goal: null, domains: [], serverExams: NO_EXAMS });
  const requestId = useRef(0);

  const load = useCallback(async () => {
    // Every call (and every session change) invalidates the previous request, so a
    // late response for a signed-out learner can never be shown to the next visitor.
    const id = ++requestId.current;
    if (authLoading) return;
    if (!user) {
      setData({ score: null, goal: null, domains: [], serverExams: NO_EXAMS });
      setStatus('guest');
      return;
    }
    if (!courseId) return;
    setStatus('loading');
    let timer: number | undefined;
    try {
      const timeout = new Promise<never>((_, reject) => {
        timer = window.setTimeout(() => reject(new Error('timeout')), FETCH_TIMEOUT_MS);
      });
      const [attempt, enrollment, serverExams] = await Promise.race([
        Promise.all([
          diagnosticService.getLatestFinishedAttempt(user.id, courseId),
          enrollmentService.getEnrollment(user.id, courseId),
          // Auxiliary: if the server history cannot be read, keep this device's results
          // instead of failing the whole page.
          fetchServerCompletedExams(user.id, courseId).catch((err: unknown) => {
            console.error('[Natija] server exam history unavailable:', err);
            return NO_EXAMS;
          }),
        ]),
        timeout,
      ]);
      if (id !== requestId.current) return;
      setData({
        score: attempt?.total_score ?? null,
        goal: enrollment?.goal_score ?? null,
        domains: attempt ? attemptToDomainResults(attempt) : [],
        serverExams,
      });
      setStatus('ready');
    } catch (err) {
      if (id !== requestId.current) return;
      console.error('[Natija] load failed:', err);
      setStatus('error');
    } finally {
      window.clearTimeout(timer);
    }
  }, [user, authLoading, courseId]);

  useEffect(() => {
    load();
    return () => {
      requestId.current += 1;
    };
  }, [load]);

  return { status, data, reload: load };
}

export default function AttestatsiyaResults() {
  const course = useCourseContext();
  const slug = course?.slug ?? '';
  const { status, data, reload } = useDiagnosticData(course?.courseId ?? '');
  const { profile } = useXpProfile(0);
  const { pathname, search } = useLocation();

  const heading = (
    <h1 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight">Natija va tahlil</h1>
  );
  const wrap = (children: React.ReactNode) => (
    <div className="na-sans w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
      {heading}
      {children}
    </div>
  );

  if (status === 'guest') return wrap(<GuestGate next={`${pathname}${search}`} />);
  if (status === 'error') return wrap(<LoadError onRetry={reload} />);
  if (course?.error) return wrap(<LoadError onRetry={course.reload} />);
  if (status === 'loading' || !course || course.loading || !course.summary) {
    return wrap(
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Natijalar yuklanmoqda">
        {[0, 1, 2].map((i) => <div key={i} className="h-48 rounded-2xl bg-surface-hover animate-pulse" />)}
      </div>
    );
  }

  const summary = course.summary;
  const exams = mergeCompletedExams(getCompletedExams(), data.serverExams);
  const errorsCount = learningEngineService.getErrors().length;
  const reviewCount = learningEngineService.getReviewQueue().length;
  const streak = profile?.streak_days ?? 0;
  const hasResults =
    data.score !== null || exams.topicTestIds.length > 0 || exams.mockExamIds.length > 0 || summary.completedLessons > 0;

  const achievements = buildAchievements({
    completedLessons: summary.completedLessons,
    streakDays: streak,
    completedTopicTests: exams.topicTestIds.length,
  });
  const strip = (
    <StatStrip
      percent={summary.percent}
      items={[
        { id: 'lessons', icon: <PlayCircle className="h-6 w-6" />, label: 'Darslar', value: `${summary.completedLessons}/${summary.totalLessons}` },
        { id: 'tests', icon: <FileCheck2 className="h-6 w-6" />, label: 'Mavzu testlari', value: `${exams.topicTestIds.length}/${mockTopicTests.length}` },
        { id: 'xp', icon: <Zap className="h-6 w-6" />, label: 'Tajriba', value: `${profile?.xp ?? 0} XP` },
        { id: 'streak', icon: <CalendarDays className="h-6 w-6" />, label: 'Seriya', value: `${streak} kun` },
      ]}
    />
  );

  if (!hasResults) {
    return wrap(
      <>
        {strip}
        <NoResults slug={slug} />
        <AchievementGrid items={achievements} />
      </>
    );
  }

  const weakDomains = [...data.domains].filter((d) => d.percentage < 50).sort((a, b) => a.percentage - b.percentage).slice(0, 3);
  return wrap(
    <>
      {strip}
      <div className="grid gap-5 md:grid-cols-2">
        <Panel title="Prognoz ball">
          {data.score !== null ? (
            <div className="flex flex-col items-center gap-3 text-center">
              <ScoreRing score={data.score} />
              {data.goal !== null && (
                <p className={`text-sm font-bold ${data.score >= data.goal ? 'text-progress' : 'text-text-primary'}`}>
                  {data.score >= data.goal ? 'Maqsadga yetdingiz' : `Maqsad ${data.goal} ball — ${data.goal - data.score} ball qoldi`}
                </p>
              )}
              <Link to={coursePath(slug, 'diagnostika')} className="text-xs font-bold text-progress hover:underline underline-offset-4">
                Diagnostikani qayta topshirish
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-text-secondary">Prognoz diagnostika natijasidan hisoblanadi.</p>
              <Link to={coursePath(slug, 'diagnostika')} className={primaryAction}>
                Diagnostikani boshlash <ArrowRight className="w-4 h-4" aria-hidden />
              </Link>
            </div>
          )}
        </Panel>

        <Panel title="Koʻrsatkichlar">
          <div className="space-y-0.5">
            <MetricRow icon={<BookOpen className="w-4 h-4" />} label="Darslar" value={`${summary.completedLessons}/${summary.totalLessons}`} />
            <MetricRow icon={<FileText className="w-4 h-4" />} label="Mavzu testlari" value={`${exams.topicTestIds.length}/${mockTopicTests.length}`} to={coursePath(slug, 'testlar')} />
            <MetricRow icon={<Award className="w-4 h-4" />} label="Mock imtihonlar" value={exams.mockExamIds.length} to={coursePath(slug, 'imtihon')} />
            <MetricRow icon={<Brain className="w-4 h-4" />} label="Xatolar" value={errorsCount} to={coursePath(slug, 'xatolar')} />
            <MetricRow icon={<Clock className="w-4 h-4" />} label="Takrorlash navbati" value={reviewCount} to={coursePath(slug, 'xatolar')} />
          </div>
        </Panel>
      </div>

      {data.domains.length > 0 && (
        <section aria-labelledby="analysis-heading" className="rounded-2xl border border-border-card p-5 sm:p-6 space-y-4">
          <h2 id="analysis-heading" className="flex items-center gap-2 text-base font-extrabold text-text-primary">
            <BarChart3 className="w-4 h-4 text-progress" aria-hidden /> Bilim tahlili
          </h2>
          <ul className="space-y-3">
            {[...data.domains].sort((a, b) => a.percentage - b.percentage).map((d) => (
              <li key={d.name} className="space-y-1">
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-text-primary na-wrap">{domainLabel(d.name)}</span>
                  <span className="font-bold text-text-secondary tabular-nums">{d.percentage}%</span>
                </div>
                <div className="h-2 rounded-full bg-progress-track overflow-hidden" aria-hidden>
                  <div className={`h-full rounded-full ${d.percentage >= 70 ? 'bg-progress' : d.percentage >= 50 ? 'bg-warning-amber' : 'bg-error-red'}`} style={{ width: `${d.percentage}%` }} />
                </div>
              </li>
            ))}
          </ul>
          {weakDomains.length > 0 && (
            <div className="border-t border-border-card pt-4 space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-text-secondary">
                <AlertTriangle className="w-3.5 h-3.5 text-error-red" aria-hidden /> Eng zaif boʻlimlar
              </p>
              <div className="flex flex-wrap gap-2">
                {weakDomains.map((d) => (
                  <Link key={d.name} to={coursePath(slug, 'testlar')} className="inline-flex items-center gap-1.5 rounded-lg border border-error-red/25 bg-error-red/10 px-3 py-1.5 text-xs font-semibold text-error-red hover:bg-error-red/15">
                    {domainLabel(d.name)} · {d.percentage}% <ArrowRight className="w-3 h-3" aria-hidden />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      <AchievementGrid items={achievements} />

      <nav aria-label="Keyingi qadamlar" className="flex flex-wrap gap-3">
        <Link to={coursePath(slug, 'imtihon')} className={data.score === null ? secondaryAction : primaryAction}>
          <Target className="w-4 h-4" aria-hidden /> Mock imtihonlar
        </Link>
        <Link to={coursePath(slug, 'xatolar')} className={secondaryAction}>
          <Brain className="w-4 h-4" aria-hidden /> Xatolar va takrorlash {reviewCount > 0 && `(${reviewCount})`}
        </Link>
        <Link to={coursePath(slug)} className={secondaryAction}>Bosh sahifa</Link>
      </nav>
    </>
  );
}

function NoResults({ slug }: { slug: string }) {
  return (
    <section aria-labelledby="no-results-heading" className="flex flex-col items-center rounded-2xl border border-border-card px-6 py-10 text-center sm:py-12">
      <FileSearch className="h-14 w-14 text-accent-blue" strokeWidth={1.5} aria-hidden />
      <h2 id="no-results-heading" className="mt-4 text-2xl font-extrabold text-text-primary">Hozircha tahlil uchun maʼlumot yoʻq</h2>
      <p className="mt-2 max-w-md text-[15px] leading-relaxed text-text-secondary">
        Diagnostikadan keyin bu yerda prognoz ball, kuchli va zaif mavzularingiz koʻrinadi.
      </p>
      <div className="mt-6 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
        <Link to={coursePath(slug, 'diagnostika')} className={`${primaryAction} px-7 text-base`}>
          Diagnostikani boshlash
        </Link>
        <Link to={coursePath(slug, 'testlar')} className={`${secondaryAction} px-7 py-3 text-base`}>
          Mavzu testlari
        </Link>
      </div>
    </section>
  );
}

/** Guest view: the header shows Kirish / Roʻyxatdan oʻtish too — both read the same session. */
function GuestGate({ next }: { next: string }) {
  return (
    <section className="max-w-lg rounded-2xl border border-border-card p-8 space-y-4">
      <h2 className="text-xl font-extrabold text-text-primary">Natijalaringizni koʻrish uchun tizimga kiring</h2>
      <p className="text-[15px] text-text-secondary">Diagnostika va test natijalari hisobingizda saqlanadi. Kirganingizdan keyin shu sahifaga qaytasiz.</p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link to={authHref('login', next)} className={`${primaryAction} px-7 text-base`}><LogIn className="w-4 h-4" aria-hidden /> Kirish</Link>
        <Link to={authHref('signup', next)} className={`${secondaryAction} px-6 py-3 text-base`}><UserPlus className="w-4 h-4" aria-hidden /> Roʻyxatdan oʻtish</Link>
      </div>
    </section>
  );
}

function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <section role="alert" className="max-w-md mx-auto rounded-2xl border border-border-card p-8 text-center space-y-4">
      <h2 className="text-lg font-extrabold text-text-primary">Maʼlumotlarni yuklab boʻlmadi</h2>
      <p className="text-sm text-text-secondary">Internet aloqasini tekshiring va qayta urinib koʻring.</p>
      <button type="button" onClick={onRetry} className={primaryAction}>
        <RefreshCw className="w-4 h-4" aria-hidden /> Qayta urinish
      </button>
    </section>
  );
}
