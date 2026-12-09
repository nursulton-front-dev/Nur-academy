import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, LogIn, RefreshCw, Compass, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { enrollmentService, type MyCourse } from '../lib/enrollmentService';
import { fetchCourseSummary } from '../lib/attestatsiyaCourse';
import type { CourseSummary } from '../lib/courseSummary';
import { upcomingCourses } from '../data/upcomingCourses';
import { resolveSubject } from '../lib/subjects';
import { Seo } from '../components/Seo';
import SubjectCover from '../components/subject/SubjectCover';
import MyCourseCard from '../components/cabinet/MyCourseCard';
import ProgressSummary from '../components/cabinet/ProgressSummary';
import { primaryAction, secondaryAction, textAction } from '../components/app/actionStyles';

interface EnrolledItem {
  my: MyCourse;
  summary: CourseSummary | null;
}

type Status = 'loading' | 'guest' | 'error' | 'ready';

function firstName(fullName: string | undefined): string {
  const name = (fullName ?? '').trim();
  return name ? name.split(/\s+/)[0] : 'ustoz';
}

export default function MyLearning() {
  const { user, loading: authLoading } = useAuth();
  const [status, setStatus] = useState<Status>('loading');
  const [items, setItems] = useState<EnrolledItem[]>([]);
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setStatus('guest');
      return;
    }
    let active = true;
    setStatus('loading');

    (async () => {
      try {
        const myCourses = await enrollmentService.listMyCourses(user.id);
        const withSummary = await Promise.all(
          myCourses.map(async (my): Promise<EnrolledItem> => {
            try {
              return { my, summary: await fetchCourseSummary(my.course.id, user.id) };
            } catch (err) {
              console.error('[cabinet] progress load failed for', my.course.id, err);
              return { my, summary: null };
            }
          })
        );
        if (!active) return;
        setItems(withSummary);
        setStatus('ready');
      } catch (err) {
        console.error('[cabinet] courses load failed:', err);
        if (active) setStatus('error');
      }
    })();

    return () => {
      active = false;
    };
  }, [authLoading, user, attempt]);

  const seo = (
    <Seo
      title="Mening kurslarim — taʼlim kabineti"
      description="Nur Academy — oʻqituvchilar uchun taʼlim platformasi. Kurslaringiz va oʻqish jarayoni."
      canonicalPath="/dashboard"
    />
  );

  return (
    <div className="na-sans bg-surface min-h-[calc(100dvh-4rem)]">
      {seo}
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-6 sm:space-y-8">
        {status === 'guest' ? (
          <GuestState />
        ) : (
          <>
            <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
              <div className="min-w-0">
                {user && (
                  <p className="text-sm text-text-secondary">
                    Xush kelibsiz, <span className="font-semibold text-text-primary">{firstName(user.user_metadata?.full_name as string | undefined)}</span>
                  </p>
                )}
                <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">Mening kurslarim</h1>
              </div>
              <Link to="/courses" className={textAction}>
                <Plus className="w-4 h-4" aria-hidden />
                Kurs qoʻshish
              </Link>
            </header>

            {status === 'loading' && <LoadingState />}
            {status === 'error' && <ErrorState onRetry={retry} />}
            {status === 'ready' && items.length === 0 && <EmptyState />}
            {status === 'ready' && items.length > 0 && (
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px] items-start">
                <section aria-labelledby="active-heading" className="space-y-4 min-w-0">
                  <h2 id="active-heading" className="text-base font-extrabold text-text-primary">
                    Faol kurslar <span className="text-text-secondary font-semibold tabular-nums">({items.length})</span>
                  </h2>
                  {items.map(({ my, summary }) => (
                    <React.Fragment key={my.course.id}>
                      <MyCourseCard my={my} summary={summary} />
                    </React.Fragment>
                  ))}
                </section>
                <div className="lg:sticky lg:top-20 lg:pt-10">
                  <ProgressSummary
                    items={items.map(({ my, summary }) => ({ id: my.course.id, title: my.course.title, summary }))}
                  />
                </div>
              </div>
            )}

            {status === 'ready' && <UpcomingStrip />}
          </>
        )}
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]" aria-busy="true" aria-label="Kurslar yuklanmoqda">
      <div className="h-56 rounded-2xl bg-surface-hover animate-pulse" />
      <div className="h-56 rounded-2xl bg-surface-hover animate-pulse" />
    </div>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-border-card p-8 text-center space-y-4">
      <h2 className="text-lg font-extrabold text-text-primary">Kurslaringizni yuklab boʻlmadi</h2>
      <p className="text-sm text-text-secondary max-w-md mx-auto">Internet aloqasini tekshiring va qayta urinib koʻring.</p>
      <button type="button" onClick={onRetry} className={primaryAction}>
        <RefreshCw className="w-4 h-4" aria-hidden /> Qayta urinish
      </button>
    </div>
  );
}

function EmptyState() {
  return (
    <section className="rounded-2xl border border-dashed border-border-card p-8 sm:p-12 flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
      <SubjectCover subject="informatika" className="w-28 h-28 rounded-2xl shrink-0" />
      <div className="space-y-3 text-center sm:text-left">
        <h2 className="text-xl font-extrabold text-text-primary">Hali kursga yozilmagansiz</h2>
        <p className="text-sm text-text-secondary max-w-md leading-relaxed">
          Katalogdan kurs tanlang — yozilganingizdan keyin u shu yerda progress bilan koʻrinadi.
        </p>
        <Link to="/courses" className={primaryAction}>
          <Compass className="w-4 h-4" aria-hidden />
          Kurslar katalogiga oʻtish
        </Link>
      </div>
    </section>
  );
}

function GuestState() {
  return (
    <section className="max-w-xl mx-auto py-10 text-center space-y-5">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary">Mening kurslarim</h1>
      <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
        Kurslaringiz, testlar va oʻqish jarayonini koʻrish uchun hisobingizga kiring.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link to="/login?next=%2Fdashboard" className={primaryAction}>
          <LogIn className="w-4 h-4" aria-hidden /> Kirish
        </Link>
        <Link to="/signup" className={secondaryAction}>Roʻyxatdan oʻtish</Link>
      </div>
    </section>
  );
}

function UpcomingStrip() {
  return (
    <section aria-labelledby="upcoming-heading" className="border-t border-border-card pt-6 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="upcoming-heading" className="text-base font-extrabold text-text-primary">Tayyorlanayotgan kurslar</h2>
        <Link to="/courses#rejadagi-kurslar" className={textAction}>
          Katalogda koʻrish <ArrowRight className="w-3.5 h-3.5" aria-hidden />
        </Link>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {upcomingCourses.map((c) => (
          <li key={c.id} className="flex items-center gap-3 rounded-xl border border-border-card p-3">
            <SubjectCover subject={resolveSubject({ slug: c.id, title: c.title })} className="w-14 h-14 rounded-lg shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-text-primary na-wrap">{c.title}</p>
              <p className="text-xs text-text-secondary">{c.badge} · {c.notice}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
