import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  ChevronDown,
  Code2,
  GraduationCap,
  ImageIcon,
  Info,
  Laptop,
  Lock,
  Monitor,
  Network,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import { coursePath } from '../lib/courses';
import { mockTopicTests, mockModules, type TopicTest } from '../data/attestatsiyaMocks';
import { AppPage, ScreenHeader } from '../components/app/AppPage';
import { primaryAction, secondaryAction } from '../components/app/actionStyles';
import { useCourseContext } from '../contexts/CourseContext';
import { useCompletedExams } from '../hooks/useCompletedExams';

const MODULE_ICON: Record<string, LucideIcon> = {
  m1: Laptop,
  m2: Monitor,
  m3: Calculator,
  m4: Code2,
  m5: ImageIcon,
  m6: Network,
  m7: ShieldCheck,
  m8: GraduationCap,
};

export default function AttestatsiyaTests() {
  const navigate = useNavigate();
  const { slug = 'attestatsiya' } = useParams<{ slug: string }>();
  const course = useCourseContext();
  const completed = useCompletedExams(course?.courseId);

  const total = mockTopicTests.length;
  const lockedCount = mockTopicTests.filter((t) => t.status === 'locked').length;
  const openCount = total - lockedCount;
  const totalQuestions = mockTopicTests.reduce((acc, t) => acc + t.questionsCount, 0);

  return (
    <AppPage className="na-sans text-left">
      <ScreenHeader
        title="Mavzu testlari"
        summary={[`${total} ta test`, `${openCount} ta ochiq`, `${lockedCount} ta yopiq`, `${totalQuestions} ta savol`]}
      />

      {/* The unlock rule is the same for every locked test, so it is stated once. */}
      {lockedCount > 0 && (
        <p className="mb-4 flex items-center gap-3 rounded-xl bg-progress-soft px-4 py-3 text-[15px] text-text-primary">
          <Info className="h-5 w-5 shrink-0 text-progress" aria-hidden />
          Keyingi test tegishli modul yakunlangach ochiladi.
        </p>
      )}

      <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2" aria-label="Modullar boʻyicha testlar">
        {mockTopicTests.map((test) => (
          <TopicTestCard
            key={test.id}
            test={test}
            done={completed.topicTestIds.includes(test.id)}
            onStart={() => navigate(coursePath(slug, `imtihon/${test.id}`))}
          />
        ))}
      </ul>
    </AppPage>
  );
}

interface TopicTestCardProps {
  test: TopicTest;
  done: boolean;
  onStart: () => void;
}

const TopicTestCard: React.FC<TopicTestCardProps> = ({ test, done, onStart }) => {
  const [expanded, setExpanded] = useState(false);
  const mod = mockModules.find((m) => m.id === test.moduleId);
  const Icon = MODULE_ICON[test.moduleId] ?? Laptop;
  const locked = test.status === 'locked';
  const descId = `test-desc-${test.id}`;

  return (
    <li
      className={`rounded-2xl border bg-surface px-4 py-3.5 transition-colors ${
        locked ? 'border-border-card' : 'border-progress/40 bg-progress-soft/40 hover:border-progress/70'
      }`}
    >
      <div className="flex items-center gap-3.5">
        <span
          aria-hidden
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            locked ? 'bg-surface-muted text-text-secondary' : 'bg-surface text-progress-strong shadow-[0_1px_2px_rgba(21,40,39,0.08)]'
          }`}
        >
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[17px] font-bold leading-snug text-text-primary">{test.title}</h2>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-text-secondary">
            <span>{test.questionsCount} ta savol</span>
            {done && (
              <span className="inline-flex items-center gap-1 font-semibold text-success-green">
                <CheckCircle2 className="h-4 w-4" aria-hidden /> Topshirilgan
              </span>
            )}
            {mod?.description && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                aria-expanded={expanded}
                aria-controls={descId}
                className="inline-flex items-center gap-0.5 rounded font-semibold text-link hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-progress/40"
              >
                {expanded ? 'Yopish' : 'Batafsil'}
                <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden />
              </button>
            )}
          </p>
        </div>
        {locked ? (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-surface-muted px-3 py-2 text-sm font-semibold text-text-secondary">
            <Lock className="h-4 w-4" aria-hidden /> Yopiq
          </span>
        ) : (
          <button
            type="button"
            onClick={onStart}
            aria-label={`${test.title}: ${done ? 'qayta topshirish' : 'boshlash'}`}
            className={`${done ? secondaryAction : primaryAction} shrink-0 px-4 py-2.5`}
          >
            {done ? 'Qayta topshirish' : 'Boshlash'} <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        )}
      </div>
      {expanded && mod?.description && (
        <p id={descId} className="mt-3 max-w-[70ch] border-t border-border-card pt-3 text-[15px] leading-relaxed text-text-secondary">
          {mod.description}
        </p>
      )}
    </li>
  );
};
