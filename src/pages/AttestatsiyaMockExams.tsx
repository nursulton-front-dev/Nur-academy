import React, { useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Clock, ListChecks, Lock } from 'lucide-react';
import { coursePath, GEOGRAFIYA_SLUG } from '../lib/courses';
import { mockExams, type MockExam } from '../data/attestatsiyaMocks';
import { getTierLimits, UNLIMITED_THRESHOLD } from '../lib/subscription';
import { AppPage, ScreenHeader } from '../components/app/AppPage';
import { primaryAction, secondaryAction, textAction } from '../components/app/actionStyles';
import GeografiyaMockExamsView from '../components/geografiya/GeografiyaMockExamsView';
import { useCourseContext } from '../contexts/CourseContext';
import { useCompletedExams } from '../hooks/useCompletedExams';
import { useProStatus } from '../hooks/useProStatus';

/** Used only when the course row has no exam_duration_minutes. */
const FALLBACK_DURATION_MIN = 120;
const LOCKED_PAGE_SIZE = 5;

type Tab = 'available' | 'locked';

export default function AttestatsiyaMockExams() {
  const { slug = 'attestatsiya' } = useParams<{ slug: string }>();
  if (slug === GEOGRAFIYA_SLUG) return <GeografiyaMockExamsView />;
  return <InformatikaMockExams slug={slug} />;
}

function InformatikaMockExams({ slug }: { slug: string }) {
  const navigate = useNavigate();
  const course = useCourseContext();
  const completed = useCompletedExams(course?.courseId);
  const { isPro, loading: tierLoading } = useProStatus();
  const [tab, setTab] = useState<Tab>('available');
  const [page, setPage] = useState(0);
  const tabRefs = { available: useRef<HTMLButtonElement>(null), locked: useRef<HTMLButtonElement>(null) };

  const available = mockExams.filter((e) => e.status !== 'locked');
  const locked = mockExams.filter((e) => e.status === 'locked');
  const duration = course?.examDurationMinutes ?? FALLBACK_DURATION_MIN;
  const attemptLimit = getTierLimits(isPro ? 'pro' : 'free').mockExamLimit;
  const attemptsText = attemptLimit >= UNLIMITED_THRESHOLD ? 'cheksiz urinish' : `${attemptLimit} ta urinish`;

  const pageCount = Math.max(1, Math.ceil(locked.length / LOCKED_PAGE_SIZE));
  const lockedPage = locked.slice(page * LOCKED_PAGE_SIZE, (page + 1) * LOCKED_PAGE_SIZE);
  const rows = tab === 'available' ? available : lockedPage;

  const select = (next: Tab) => {
    setTab(next);
    tabRefs[next].current?.focus();
  };
  // Tablist keyboard pattern: arrows / Home / End move between the two tabs.
  const onTabKey = (e: React.KeyboardEvent) => {
    if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      select(e.key === 'Home' ? 'available' : e.key === 'End' ? 'locked' : tab === 'available' ? 'locked' : 'available');
    }
  };

  return (
    <AppPage className="na-sans text-left">
      <ScreenHeader
        title="Mock imtihonlar"
        summary={[`${available.length} ta variant mavjud`, `${locked.length} ta yopiq`]}
      />

      {/* Variants available ≠ attempts allowed by the tariff — shown side by side, never merged. */}
      <p className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-progress-soft px-4 py-3 text-[15px] text-text-primary">
        <span>
          Tarifingiz: <strong>{tierLoading ? '…' : isPro ? 'Pro' : 'Free'}</strong> — {tierLoading ? '…' : attemptsText}.
        </span>
        {!tierLoading && !isPro && (
          <Link to={coursePath(slug, 'obuna')} className={textAction}>
            Tariflarni solishtirish
          </Link>
        )}
      </p>

      <div role="tablist" aria-label="Mock imtihonlar" className="mb-4 inline-flex rounded-xl border border-border-card bg-surface-muted p-1" onKeyDown={onTabKey}>
        {(
          [
            ['available', 'Mavjud', available.length],
            ['locked', 'Yopiq', locked.length],
          ] as const
        ).map(([key, label, count]) => (
          <button
            key={key}
            ref={tabRefs[key]}
            type="button"
            role="tab"
            id={`mock-tab-${key}`}
            aria-selected={tab === key}
            aria-controls="mock-tabpanel"
            tabIndex={tab === key ? 0 : -1}
            onClick={() => select(key)}
            className={`rounded-lg px-4 py-2 text-[15px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-progress/30 ${
              tab === key ? 'bg-surface text-text-primary shadow-[0_1px_2px_rgba(21,40,39,0.1)]' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {label} <span className="tabular-nums">({count})</span>
          </button>
        ))}
      </div>

      <section id="mock-tabpanel" role="tabpanel" aria-labelledby={`mock-tab-${tab}`}>
        <ul className="space-y-3">
          {rows.map((exam) => (
            <ExamRow
              key={exam.id}
              exam={exam}
              duration={duration}
              done={completed.mockExamIds.includes(exam.id)}
              onStart={() => navigate(coursePath(slug, `imtihon/${exam.id}`))}
              onResult={() => navigate(coursePath(slug, `imtihon/${exam.id}/natija`))}
            />
          ))}
        </ul>

        {tab === 'locked' && locked.length > 0 && (
          <p className="mt-3 text-sm text-text-secondary">Yopiq variantlar oldingi variantlar topshirilgach ochiladi.</p>
        )}

        {tab === 'locked' && pageCount > 1 && (
          <nav aria-label="Yopiq variantlar sahifalari" className="mt-4 flex items-center justify-between gap-3">
            <button type="button" onClick={() => setPage((p) => p - 1)} disabled={page === 0} className={`${secondaryAction} disabled:opacity-40`}>
              <ChevronLeft className="h-4 w-4" aria-hidden /> Oldingi
            </button>
            <span className="text-sm font-semibold text-text-secondary tabular-nums" aria-live="polite">
              {page + 1} / {pageCount}-sahifa
            </span>
            <button type="button" onClick={() => setPage((p) => p + 1)} disabled={page >= pageCount - 1} className={`${secondaryAction} disabled:opacity-40`}>
              Keyingi <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          </nav>
        )}
      </section>
    </AppPage>
  );
}

interface ExamRowProps {
  exam: MockExam;
  duration: number;
  done: boolean;
  onStart: () => void;
  onResult: () => void;
}

const ExamRow: React.FC<ExamRowProps> = ({ exam, duration, done, onStart, onResult }) => {
  const locked = exam.status === 'locked';
  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-border-card bg-surface px-4 py-3.5 sm:flex-row sm:items-center sm:gap-4">
      <div className="min-w-0 flex-1">
        <h2 className="text-[17px] font-bold leading-snug text-text-primary">{exam.title}</h2>
        <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-text-secondary">
          <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" aria-hidden /> {duration} daqiqa</span>
          <span className="inline-flex items-center gap-1.5"><ListChecks className="h-4 w-4" aria-hidden /> {exam.questionsCount} ta savol</span>
          {done && (
            <span className="inline-flex items-center gap-1 font-semibold text-success-green">
              <CheckCircle2 className="h-4 w-4" aria-hidden /> Topshirilgan
            </span>
          )}
        </p>
      </div>
      {locked ? (
        <span className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-surface-muted px-4 py-2.5 text-sm font-semibold text-text-secondary">
          <Lock className="h-4 w-4" aria-hidden /> Yopiq
        </span>
      ) : (
        <div className="flex shrink-0 gap-2">
          {done && (
            <button type="button" onClick={onResult} className={`${secondaryAction} flex-1 sm:flex-none`}>
              Natija
            </button>
          )}
          <button type="button" onClick={onStart} aria-label={`${exam.title}: boshlash`} className={`${primaryAction} flex-1 px-5 sm:flex-none`}>
            Boshlash <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        </div>
      )}
    </li>
  );
};
