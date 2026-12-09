import React from 'react';
import { ArrowRight, AlertTriangle, BookOpen, PlayCircle, Target, Sparkles, type LucideIcon } from 'lucide-react';
import { LessonStep } from '../../lib/lessonStepsService';
import { renderMarkdown } from '../../lib/markdown';
import { LessonIntroIllustration } from './LessonIntroIllustration';
import { primaryAction } from '../app/actionStyles';

interface StepProps {
  step: LessonStep;
  onComplete: (completed: boolean) => void;
  isLastLesson?: boolean;
  videoUrl?: string | null;
  isFirstStep?: boolean;
  /** "Oldingi" control rendered at the start of the step footer. */
  back?: React.ReactNode;
}

// Small colored eyebrow that makes each step type recognizable at a glance.
function StepEyebrow({ icon: Icon, label, color }: { icon: LucideIcon; label: string; color: string }) {
  return (
    <div className="flex items-center gap-2.5 mb-5">
      <span
        className="inline-flex items-center justify-center w-8 h-8 rounded-xl shrink-0 shadow-sm shadow-black/[0.02]"
        style={{ backgroundColor: `${color}15`, color }}
      >
        <Icon className="w-4 h-4" />
      </span>
      <span className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color }}>
        {label}
      </span>
    </div>
  );
}

function ContinueButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`${primaryAction} w-full px-7 py-3.5 sm:w-auto`}>
      {label} <ArrowRight className="h-4 w-4 stroke-[2.5]" aria-hidden />
    </button>
  );
}

/** Bottom row of every step: back on the left, the step's single forward action on the right. */
export function StepFooter({ back, children }: { back?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="mt-10 flex flex-col-reverse gap-3 border-t border-border-card pt-6 sm:flex-row sm:items-center sm:justify-between">
      {back ?? <span aria-hidden />}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">{children}</div>
    </div>
  );
}

// Plain reading step — the markdown renderer carries the premium styling.
export function TextStep({ step, onComplete, isFirstStep, back }: StepProps) {
  if (isFirstStep) {
    return (
      <div className="w-full">
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-14 items-center">
          {/* Left Column: Content */}
          <div className="space-y-6">
            <StepEyebrow icon={Sparkles} label="Kirish" color="#3B7DD8" />
            
            {step.title && (
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-extrabold text-text-primary leading-[1.15] tracking-tight">
                {step.title}
              </h1>
            )}
            
            <div className="max-w-[70ch] text-text-secondary text-base sm:text-lg leading-relaxed">
              {renderMarkdown(step.content || '')}
            </div>

            {/* Goals / Motivational block */}
            <div className="bg-gradient-to-br from-accent-blue/[0.04] to-accent-blue/[0.01] dark:from-accent-blue/[0.08] dark:to-transparent border border-accent-blue/20 rounded-3xl p-6 sm:p-8 shadow-sm flex gap-4 items-start mt-8">
              <div className="p-3 bg-accent-blue text-white rounded-2xl shrink-0 shadow-md shadow-accent-blue/20">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-text-primary mb-3">Bu darsda oʻrganasiz</h3>
                <div className="flex flex-wrap gap-2 text-[13px] font-semibold text-accent-blue">
                  <span className="px-3.5 py-1.5 rounded-full bg-accent-blue/10 dark:bg-accent-blue/15 border border-accent-blue/10">✓ Nazariy tushunchalar</span>
                  <span className="px-3.5 py-1.5 rounded-full bg-accent-blue/10 dark:bg-accent-blue/15 border border-accent-blue/10">✓ Kiber-kviz orqali bilimni tekshirish</span>
                  <span className="px-3.5 py-1.5 rounded-full bg-accent-blue/10 dark:bg-accent-blue/15 border border-accent-blue/10">✓ AI Mentor tahlili</span>
                </div>
              </div>
            </div>

            <StepFooter back={back}>
              <ContinueButton label="Darsni boshlash" onClick={() => onComplete(true)} />
            </StepFooter>
          </div>

          {/* Right Column: Illustration */}
          <div className="hidden lg:block w-full">
            <LessonIntroIllustration variant="strategy" />
          </div>
          <div className="block lg:hidden w-full max-w-[400px] mx-auto mt-6">
            <LessonIntroIllustration variant="strategy" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-8">
      <StepEyebrow icon={BookOpen} label="Nazariya" color="#3B7DD8" />
      {step.title && (
        <h2 className="text-3xl sm:text-4xl font-serif font-extrabold text-text-primary mb-6 leading-tight border-l-4 border-accent-blue pl-5">
          {step.title}
        </h2>
      )}
      <div className="text-text-primary leading-relaxed text-base sm:text-lg max-w-[70ch] prose prose-blue dark:prose-invert">
        {renderMarkdown(step.content || '')}
      </div>
      <StepFooter back={back}>
        <ContinueButton label="Tushundim, keyingi qadam" onClick={() => onComplete(true)} />
      </StepFooter>
    </div>
  );
}

export function CommonMistakesStep({ step, onComplete, back }: StepProps) {
  return (
    <div className="w-full space-y-8">
      <StepEyebrow icon={AlertTriangle} label="Xatolar tahlili" color="#E0735C" />
      <div className="w-full rounded-3xl border-2 p-8 sm:p-10 bg-error-red/[0.03] dark:bg-error-red/[0.08] border-error-red/20 shadow-sm relative overflow-hidden">
        {/* Subtle background light */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-error-red/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 mb-8 relative z-10">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 bg-error-red text-white shadow-md shadow-error-red/20">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-serif font-extrabold text-text-primary">
              {step.title || 'Koʻp uchraydigan xatolar'}
            </h2>
            <p className="text-sm text-text-secondary mt-1">Ushbu mavzuda eng ko'p yo'l qo'yiladigan xatolar va ularni to'g'rilash usullari</p>
          </div>
        </div>
        <div className="text-text-primary leading-relaxed text-base sm:text-lg relative z-10 max-w-[70ch] prose prose-red dark:prose-invert">
          {renderMarkdown(step.content || '')}
        </div>
      </div>
      <StepFooter back={back}>
        <ContinueButton label="Eslab qoldim, keyingi qadam" onClick={() => onComplete(true)} />
      </StepFooter>
    </div>
  );
}

export function SummaryStep({ step, onComplete, isLastLesson, back }: StepProps) {
  return (
    <div className="w-full space-y-8">
      <StepEyebrow icon={Target} label="Dars yakuni" color="#4CAF82" />
      <div className="w-full rounded-3xl border-2 p-8 sm:p-10 bg-success-green/[0.03] dark:bg-success-green/[0.08] border-success-green/20 shadow-sm relative overflow-hidden">
        {/* Subtle background light */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-success-green/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 mb-8 relative z-10">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 bg-success-green text-white shadow-md shadow-success-green/20">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-serif font-extrabold text-text-primary">
              {step.title || 'Xulosa va natijalar'}
            </h2>
            <p className="text-sm text-text-secondary mt-1">Darsning qisqacha mazmuni va asosiy xulosalari</p>
          </div>
        </div>
        <div className="text-text-primary leading-relaxed text-base sm:text-lg relative z-10 max-w-[70ch] prose prose-green dark:prose-invert">
          {renderMarkdown(step.content || '')}
        </div>
      </div>
      <StepFooter back={back}>
        <ContinueButton label={isLastLesson ? 'Modulni yakunlash' : 'Keyingi darsga oʻtish'} onClick={() => onComplete(true)} />
      </StepFooter>
    </div>
  );
}

// Extracts a YouTube embed URL from a watch/share/embed link.
function youtubeEmbed(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : null;
}

export function VideoStep({ step, onComplete, videoUrl, back }: StepProps) {
  const url = videoUrl || '';
  const embed = url ? youtubeEmbed(url) : null;
  return (
    <div className="w-full space-y-8">
      <StepEyebrow icon={PlayCircle} label="Videodars" color="#3B7DD8" />
      {step.title && (
        <h2 className="text-3xl sm:text-4xl font-serif font-extrabold text-text-primary border-l-4 border-accent-blue pl-5 mb-6">
          {step.title}
        </h2>
      )}
      <div className="w-full max-w-[1080px] mx-auto aspect-video rounded-3xl overflow-hidden border border-border-card bg-black shadow-lg relative group">
        {embed ? (
          <iframe
            className="w-full h-full border-none"
            src={embed}
            title={step.title || 'video'}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-text-secondary gap-3 bg-surface-muted/30">
            <PlayCircle className="w-12 h-12 text-accent-blue animate-pulse" />
            <span className="text-sm font-semibold">Video havola yuklanmoqda yoki mavjud emas</span>
          </div>
        )}
      </div>
      {step.content && (
        <div className="text-text-primary text-base sm:text-lg leading-relaxed bg-surface/50 border border-border-card/60 p-6 sm:p-8 rounded-3xl mt-6 max-w-[70ch] prose prose-blue dark:prose-invert">
          {renderMarkdown(step.content)}
        </div>
      )}
      <StepFooter back={back}>
        <ContinueButton label="Koʻrdim, keyingi qadam" onClick={() => onComplete(true)} />
      </StepFooter>
    </div>
  );
}
