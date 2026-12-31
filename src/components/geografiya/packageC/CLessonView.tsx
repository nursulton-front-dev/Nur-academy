import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, ListTree, Target } from 'lucide-react';
import { coursePath, GEOGRAFIYA_COURSE_ID, GEOGRAFIYA_SLUG } from '../../../lib/courses';
import { CLesson, getCLessons, hasServerPractice } from '../../../lib/geografiyaPackageC';
import { CBlockView } from './CBlocks';
import CMaterials from './CMaterials';
import CPractice from './CPractice';
import LessonMentor from '../../mentor/LessonMentor';

/**
 * Package C lesson page. Order is the learning order: «Dars» (title + lecture, figures beside
 * their paragraphs) → «Materiallar» → «Mashq». Practice never gates the next lesson.
 */
export default function CLessonView({ lesson }: { lesson: CLesson }) {
  const navigate = useNavigate();
  const all = getCLessons();
  const idx = all.findIndex((l) => l.lessonKey === lesson.lessonKey);
  const prev = idx > 0 ? all[idx - 1] : null;
  const next = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null;
  const go = (key: string) => navigate(coursePath(GEOGRAFIYA_SLUG, `dars/${key}`));
  const draftCount = (lesson.practice as { draftCount?: number }).draftCount ?? 0;

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-10 text-left" data-testid="c-lesson" data-lesson={lesson.lessonKey}>
      <nav aria-label="Dars yo‘li" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-text-secondary">
        <button type="button" onClick={() => navigate(coursePath(GEOGRAFIYA_SLUG))} className="inline-flex items-center gap-1.5 font-semibold hover:text-accent-blue">
          <ListTree className="w-4 h-4" aria-hidden /> Kurs mundarijasi
        </button>
        <span aria-hidden>/</span>
        <span>{lesson.moduleId} · {lesson.moduleTitle}</span>
      </nav>

      <article aria-labelledby="dars-title" className="space-y-6" data-testid="dars">
        <header className="space-y-3">
          <p className="text-xs font-bold text-accent-blue">Dars · {lesson.sourceId}</p>
          <h1 id="dars-title" className="text-3xl sm:text-4xl font-display font-bold leading-tight text-text-primary">{lesson.title}</h1>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-text-secondary">
            {lesson.duration && (
              <span className="inline-flex items-center gap-1.5"><Clock className="w-4 h-4" aria-hidden /> {lesson.duration} daqiqa</span>
            )}
            <span>{lesson.specPoint}</span>
          </div>
          <p className="flex gap-2 rounded-md tint-accent-blue border border-accent-blue/20 p-3 text-base text-text-primary">
            <Target className="w-5 h-5 text-accent-blue shrink-0 mt-0.5" aria-hidden />
            <span><strong>Dars maqsadi:</strong> {lesson.objective}</span>
          </p>
        </header>
        <div className="prose dark:prose-invert max-w-none text-text-primary text-base sm:text-[17px] leading-relaxed space-y-4" data-testid="lesson-body">
          {lesson.blocks.map((b, i) => (
            <div key={i} className="contents">
              <CBlockView block={b} />
            </div>
          ))}
        </div>
        <p className="text-xs text-text-secondary">Qoralama: C paketi mualliflik matni, o‘qituvchining mazmuniy ko‘rigi hali o‘tkazilmagan.</p>
      </article>

      <LessonMentor slug={GEOGRAFIYA_SLUG} courseId={GEOGRAFIYA_COURSE_ID} lessonId={lesson.lessonKey} />

      <CMaterials lesson={lesson} />

      <section aria-labelledby="mashq-heading" className="space-y-3" data-testid="mashq">
        <h2 id="mashq-heading" className="text-xl font-display font-bold text-text-primary">Mashq</h2>
        {hasServerPractice(lesson) ? (
          <div key={lesson.lessonKey}>
            <CPractice lesson={lesson} />
          </div>
        ) : (
          <p className="rounded-md border border-dashed border-border-card p-4 text-base text-text-secondary" data-testid="practice-review">
            Bu dars mashqi tayyorlanmoqda: {draftCount} ta savol o‘qituvchi tekshiruvida. Hozircha keyingi darsni o‘qishda davom eting.
          </p>
        )}
      </section>

      <nav aria-label="Darslar" className="flex flex-wrap items-center justify-between gap-4 border-t border-border-card pt-5">
        {prev ? (
          <button type="button" onClick={() => go(prev.lessonKey)} className="inline-flex items-center gap-2 text-sm font-bold text-text-secondary hover:text-text-primary">
            <ArrowLeft className="w-4 h-4" aria-hidden /> {prev.sourceId}. {prev.title}
          </button>
        ) : <span />}
        {next && (
          <button type="button" onClick={() => go(next.lessonKey)} data-testid="next-lesson" className="inline-flex items-center gap-2 rounded-md tint-accent-blue px-4 py-2.5 text-sm font-bold text-accent-blue hover:bg-accent-blue/15">
            Keyingi dars: {next.sourceId}. {next.title}
          </button>
        )}
      </nav>
    </div>
  );
}
