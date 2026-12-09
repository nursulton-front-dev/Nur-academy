import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  Maximize2,
  RefreshCw,
  X,
  AlertTriangle
} from 'lucide-react';
import { renderMarkdown } from '../../lib/markdown';
import { coursePath, GEOGRAFIYA_SLUG } from '../../lib/courses';
import {
  geografiyaService,
  GeografiyaLesson,
  GeografiyaAsset,
} from '../../lib/geografiyaService';
import CLessonView from './packageC/CLessonView';
import CPractice from './packageC/CPractice';

interface GeografiyaLessonViewProps {
  lessonId: string;
}

/** Package C lessons get their own page; everything else (A lessons, archive) keeps the A view. */
export default function GeografiyaLessonView({ lessonId }: GeografiyaLessonViewProps) {
  const lesson = geografiyaService.getLessonById(lessonId);
  if (lesson?.packageC) {
    return (
      <div key={lesson.packageC.lessonKey}>
        <CLessonView lesson={lesson.packageC} />
      </div>
    );
  }
  return (
    <div key={lessonId}>
      <ALessonView lessonId={lessonId} />
    </div>
  );
}

function ALessonView({ lessonId }: GeografiyaLessonViewProps) {
  const navigate = useNavigate();
  const lesson = geografiyaService.getLessonById(lessonId);
  const allLessons = geografiyaService.getLessons();

  // Navigation: prev / next
  // Resolve by the canonical id: an alias URL ('M6-D5') or an archived A lesson is not in the list.
  const currentIndex = lesson ? allLessons.findIndex((l) => l.id === lesson.id) : -1;
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson = currentIndex >= 0 && currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;

  const practice = geografiyaService.getPracticeSubject(lessonId);

  // Asset zoom modal state
  const [zoomAsset, setZoomAsset] = useState<GeografiyaAsset | null>(null);

  if (!lesson) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
        <h3 className="text-xl font-bold text-text-primary">Dars topilmadi: {lessonId}</h3>
        <p className="text-xs text-text-secondary">Ushbu dars Geografiya kursi dasturida mavjud emas.</p>
        <button
          onClick={() => navigate(coursePath(GEOGRAFIYA_SLUG))}
          className="px-5 py-2.5 rounded-xl bg-accent-blue text-white text-xs font-bold"
        >
          Kurs bosh sahifasiga qaytish
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-8 text-left font-sans">
      {/* Top Breadcrumb & Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-card pb-4">
        <button
          onClick={() => navigate(coursePath(GEOGRAFIYA_SLUG))}
          className="inline-flex items-center gap-2 text-xs font-bold text-text-secondary hover:text-accent-blue transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Geografiya kabinetiga qaytish
        </button>

        <div className="flex items-center gap-3">
          <span className="text-xs text-text-secondary font-mono">
            {lesson.id}
          </span>
        </div>
      </div>

      {/* Lesson Header */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs text-accent-blue font-bold uppercase tracking-wider">
          <Layers className="w-4 h-4" />
          <span>{lesson.moduleTitle}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-serif font-extrabold text-text-primary leading-tight">
          {lesson.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-xs text-text-secondary pt-1">
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            <span>Davomiyligi: {lesson.duration} daqiqa</span>
          </div>
          <div className="flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" />
            <span>Spetsifikatsiya: {lesson.specSection}-bo‘lim ({lesson.specPoint})</span>
          </div>
          {lesson.words && (
            <div className="flex items-center gap-1.5">
              <span>Hajmi: {lesson.words} so‘z</span>
            </div>
          )}
        </div>
      </div>

      {lesson.archivedA && (
        <div role="note" className="flex gap-3 p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 text-sm text-text-primary">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
          <span>
            Bu dars A paketining avvalgi versiyasi. {lesson.moduleId} moduli endi C paketi darslari bilan o‘qitiladi;
            shu ID dagi C darsi boshqa mazmunga ega bo‘lishi mumkin. Bu yerdagi natijalar faqat shu A darsiga tegishli.
          </span>
        </div>
      )}

      {/* Lesson Linked Assets (if any from manifest) */}
      {lesson.assets && lesson.assets.length > 0 && (
        <div className="space-y-3 bg-surface border border-border-card rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-text-secondary">
            <ImageIcon className="w-4 h-4 text-accent-blue" />
            <span>Mavzuga oid ko‘rgazmali materiallar</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {lesson.assets.map((asset) => (
              <div
                key={asset.assetId}
                className="group relative bg-primary-bg border border-border-card rounded-xl overflow-hidden p-3 space-y-2 hover:border-accent-blue/50 transition-all cursor-pointer"
                onClick={() => setZoomAsset(asset)}
              >
                <div className="h-44 w-full flex items-center justify-center overflow-hidden rounded-lg bg-black/5 dark:bg-white/5 relative">
                  <img
                    src={asset.url}
                    alt={asset.altText}
                    className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
                  />
                  <div className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-text-primary">{asset.title}</p>
                  <p className="text-[10px] text-text-secondary mt-0.5 line-clamp-1">{asset.altText}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lesson Markdown Body */}
      <div className="bg-surface border border-border-card rounded-2xl p-6 sm:p-8 space-y-4">
        {/* renderMarkdown returns React elements (as in AttestatsiyaLesson); passing them as an HTML
            string printed "[object Object]" instead of the lesson text in every Geografiya lesson. */}
        <div
          className="prose dark:prose-invert max-w-none text-text-primary text-sm sm:text-base leading-relaxed space-y-4"
          data-testid="lesson-body"
        >
          {renderMarkdown(lesson.content)}
        </div>
      </div>

      {/* Lesson practice: graded on the server, keys never reach the browser. */}
      {practice && (
        <section aria-label="Mashq">
          <CPractice lesson={practice} />
        </section>
      )}

      {/* Prev / Next Lesson Navigation Footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-border-card">
        {prevLesson ? (
          <button
            onClick={() => navigate(coursePath(GEOGRAFIYA_SLUG, `dars/${prevLesson.id}`))}
            className="inline-flex items-center gap-2 text-xs font-bold text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Oldingi dars: {prevLesson.id}
          </button>
        ) : <div />}

        {nextLesson ? (
          <button
            onClick={() => navigate(coursePath(GEOGRAFIYA_SLUG, `dars/${nextLesson.id}`))}
            className="inline-flex items-center gap-2 text-xs font-bold text-accent-blue hover:text-accent-blue/80 transition-colors cursor-pointer"
          >
            Keyingi dars: {nextLesson.id}
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : <div />}
      </div>

      {/* Image Zoom Modal */}
      {zoomAsset && (
        <div
          className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomAsset(null)}
        >
          <div
            className="bg-surface border border-border-card rounded-2xl max-w-4xl w-full p-6 space-y-4 text-left relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <div>
                <span className="font-mono text-xs font-bold text-accent-blue bg-accent-blue/10 px-2 py-0.5 rounded">
                  {zoomAsset.assetId}
                </span>
                <h3 className="text-base font-bold text-text-primary mt-1">{zoomAsset.title}</h3>
              </div>
              <button
                onClick={() => setZoomAsset(null)}
                className="p-1.5 rounded-lg border border-border-card hover:bg-surface-hover text-text-secondary cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[70vh] flex items-center justify-center bg-black/5 dark:bg-white/5 rounded-xl p-2">
              <img
                src={zoomAsset.url}
                alt={zoomAsset.altText}
                className="max-h-[65vh] max-w-full object-contain"
              />
            </div>

            <div className="text-xs text-text-secondary space-y-1">
              <p><strong>Izoh:</strong> {zoomAsset.altText}</p>
              <p className="text-[10px] text-amber-500"><strong>Litsenziya:</strong> {zoomAsset.licenseStatus}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
