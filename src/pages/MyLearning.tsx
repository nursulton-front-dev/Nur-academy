import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, LogIn, RefreshCw, Compass } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { enrollmentService, type MyCourse } from '../lib/enrollmentService';
import { fetchCourseSummary } from '../lib/attestatsiyaCourse';
import type { CourseSummary } from '../lib/courseSummary';
import { upcomingCourses } from '../data/upcomingCourses';
import { resolveSubject } from '../lib/subjects';
import { Seo } from '../components/Seo';
import PageBand from '../components/app/PageBand';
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
      description="Sultan’s Academy — oʻqituvchilar uchun taʼlim platformasi. Kurslaringiz va oʻqish jarayoni."
      canonicalPath="/dashboard"
    />
  );

  if (status === 'guest') {
    return (
      <div className="na-sans px-4">
        {seo}
        <GuestState />
      </div>
    );
  }

  return (
    <div className="na-sans">
      {seo}
      <PageBand
        title={user ? `Assalomu alaykum, ${firstName(user.user_metadata?.full_name as string | undefined)}` : 'Mening kurslarim'}
        lead="Qolgan joyingizdan davom eting."
        action={
          <Link to="/courses" className={primaryAction}>
            <Plus className="h-4 w-4" aria-hidden />
            Kurs qoʻshish
          </Link>
        }
      />
      <div className="mx-auto w-full max-w-[1280px] space-y-10 px-4 pb-14 pt-8 sm:px-6 lg:px-8">
        {status === 'loading' && <LoadingState />}
        {status === 'error' && <ErrorState onRetry={retry} />}
        {status === 'ready' && items.length === 0 && <EmptyState />}
        {status === 'ready' && items.length > 0 && (
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
            <section aria-labelledby="active-heading" className="min-w-0 space-y-4">
              <h2 id="active-heading" className="font-display text-2xl font-bold text-text-primary">Mening kurslarim</h2>
              {items.map(({ my, summary }) => (
                <React.Fragment key={my.course.id}>
                  <MyCourseCard my={my} summary={summary} />
                </React.Fragment>
              ))}
            </section>
            <div className="lg:sticky lg:top-24">
              <ProgressSummary
                items={items.map(({ my, summary }) => ({ id: my.course.id, title: my.course.title, summary }))}
              />
            </div>
          </div>
        )}
        {status === 'ready' && <UpcomingStrip />}
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]" aria-busy="true" aria-label="Kurslar yuklanmoqda">
      <div className="h-56 rounded-lg bg-surface-hover animate-pulse" />
      <div className="h-56 rounded-lg bg-surface-hover animate-pulse" />
    </div>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="border border-border-card bg-surface p-8 text-center space-y-4">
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
    <section className="border border-border-card bg-surface p-8 sm:p-10 flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
      <SubjectCover subject="informatika" layout="arch" className="h-40 w-32 shrink-0" />
      <div className="space-y-3 text-center sm:text-left">
        <h2 className="font-display text-2xl font-bold text-text-primary">Hali kursga yozilmagansiz</h2>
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
    <section className="mx-auto my-14 max-w-xl border border-border-card bg-surface p-10 text-center space-y-5">
      <h1 className="text-2xl sm:text-3xl font-display font-bold text-text-primary">Mening kurslarim</h1>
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
    <section aria-labelledby="upcoming-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="upcoming-heading" className="font-display text-2xl font-bold text-text-primary">Tayyorlanayotgan kurslar</h2>
        <Link to="/courses#rejadagi-kurslar" className={textAction}>
          Katalogda koʻrish
        </Link>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {upcomingCourses.map((c) => (
          <li key={c.id} className="flex items-center gap-4 border border-border-card bg-surface p-3">
            <SubjectCover subject={resolveSubject({ slug: c.id, title: c.title })} className="h-16 w-16 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-text-primary na-wrap">{c.title}</p>
              <p className="text-sm text-text-secondary">{c.notice}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
