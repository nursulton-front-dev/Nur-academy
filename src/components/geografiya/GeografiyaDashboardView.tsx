import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import Meter from '../app/Meter';
import { primaryAction, secondaryAction, textAction } from '../app/actionStyles';
import SubjectCover from '../subject/SubjectCover';
import { coursePath, GEOGRAFIYA_SLUG } from '../../lib/courses';
import { geografiyaService, SectionBreakdown } from '../../lib/geografiyaService';
import { personalizationService, RouteStep, ReadinessEvaluation } from '../../lib/personalizationService';
import { useAuth } from '../../contexts/AuthContext';
import { fetchLatestResults, getCLessons, isPackageCEnabled } from '../../lib/geografiyaPackageC';

export default function GeografiyaDashboardView() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [readiness, setReadiness] = useState<ReadinessEvaluation | null>(null);
  const [route, setRoute] = useState<RouteStep[]>([]);
  const [oddiyStatus, setOddiyStatus] = useState<any[]>([]);

  useEffect(() => {
    const done = geografiyaService.getCompletedLessons();
    setCompletedLessons(done);

    // Read real mock attempt history from localStorage
    const savedAttemptsRaw = localStorage.getItem('nur_geografiya_real_attempts');
    const realAttempts = savedAttemptsRaw ? JSON.parse(savedAttemptsRaw) : [];

    const evalResult = personalizationService.evaluateReadiness(realAttempts);
    setReadiness(evalResult);

    const builtRoute = personalizationService.buildLearningRoute(null, done);
    setRoute(builtRoute);

    const oddiy = geografiyaService.getOddiyMockStatus();
    setOddiyStatus(oddiy);
  }, []);

  // Package C progress lives on the server: a passed graded attempt marks the lesson done,
  // so a new device or a cleared browser shows the same progress.
  useEffect(() => {
    if (!user || !isPackageCEnabled()) return;
    let active = true;
    fetchLatestResults(user.id, getCLessons())
      .then((results) => {
        if (!active) return;
        results.forEach((r) => {
          if (r.passed) geografiyaService.markLessonCompleted(r.lessonKey, user.id);
        });
        setCompletedLessons(geografiyaService.getCompletedLessons());
      })
      .catch(() => {
        // Offline or not reachable: local progress stays as it is.
      });
    return () => {
      active = false;
    };
  }, [user]);

  const modules = geografiyaService.getModules();
  const allLessons = geografiyaService.getLessons();
  const totalLessons = allLessons.length;
  const doneCount = completedLessons.length;
  const progressPercent = totalLessons > 0 ? Math.round((doneCount / totalLessons) * 100) : 0;

  // Next available lesson
  const nextStep = route.find((r) => r.status === 'available') || route[0];

  const nextLesson = nextStep ? allLessons.find((l) => l.id === nextStep.lessonId) : undefined;

  return (
    <div className="na-sans text-left">
      <div className="baxmal zardozi relative [--zardozi-strength:0.24]">
        <div className="mx-auto flex max-w-[1280px] items-stretch gap-8 px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
          <div className="min-w-0 flex-1 pb-14">
            <h1 className="font-display text-4xl font-bold leading-[1.1] sm:text-5xl">Geografiya attestatsiyasi</h1>
            <p className="mt-3 max-w-prose text-base leading-relaxed text-text-secondary">
              {readiness?.descriptionUz || 'Tayyorgarlik darajangizni aniqlash uchun boshlang‘ich Real mock A sinovidan boshlang.'}
            </p>
            {readiness?.observedRange && (
              <p className="mt-2 text-base font-bold text-zar tabular-nums">
                Kuzatilgan oraliq: {readiness.observedRange.min} – {readiness.observedRange.max} ball
              </p>
            )}
            <div className="mt-6 flex flex-col flex-wrap gap-3 sm:flex-row sm:items-center">
              <button type="button" onClick={() => navigate(coursePath(GEOGRAFIYA_SLUG, 'imtihon/A'))} className={primaryAction}>
                Diagnostikadan boshlash (A)
              </button>
              {nextStep && (
                <button
                  type="button"
                  onClick={() => navigate(coursePath(GEOGRAFIYA_SLUG, `dars/${nextStep.lessonId}`))}
                  className={`${secondaryAction} py-3 text-left`}
                >
                  Davom etish: {nextLesson ? `${nextLesson.packageC?.sourceId ?? nextLesson.id}. ${nextLesson.title}` : nextStep.lessonId}
                </button>
              )}
              <a href="#mundarija" data-testid="toc-link" className={`${textAction} px-1 py-2`}>
                Kurs mundarijasi
              </a>
            </div>
            {readiness?.disclaimer && <p className="mt-5 max-w-prose text-sm text-text-secondary">{readiness.disclaimer}</p>}
          </div>
          <SubjectCover subject="geografiya" layout="arch" className="hidden w-64 shrink-0 !bg-transparent [&>span:first-child]:hidden lg:block" />
        </div>
        <div className="sharafa" aria-hidden />
      </div>

      <div className="mx-auto w-full max-w-[1280px] space-y-8 px-4 pb-14 pt-7 sm:px-6 lg:px-8">
        <section aria-label="Kurs progressi" className="grid gap-6 rounded-lg border border-border-card bg-surface p-5 sm:p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:items-center">
          <div>
            <div className="flex items-end justify-between gap-3">
              <p className="font-display text-6xl font-bold leading-none tabular-nums text-text-primary">{progressPercent}%</p>
              <p className="text-[15px] font-semibold tabular-nums text-text-secondary">{doneCount} / {totalLessons} dars yakunlangan</p>
            </div>
            <Meter value={progressPercent} label="Kurs progressi" className="mt-3 h-2.5" />
          </div>
          <div className="space-y-2 md:border-l md:border-border-card md:pl-6">
            <p className="text-[15px] font-bold text-text-primary">Kurs spetsifikatsiya (Toshkent, 2026) asosida tayyorlangan</p>
            <p className="text-[15px] leading-relaxed text-text-secondary">
              8 modul, 34 dars, har darsda 12 ta mashq, 4 ta Oddiy mock (22 savol) va 3 ta Real mock (50 savol, 90 daqiqa). Maqsad — ketma-ket ikki Real mockda 86+ ball.
            </p>
          </div>
        </section>

      {/* Modules & Lessons Curriculum (table of contents) */}
      <section id="mundarija" aria-labelledby="mundarija-heading" className="space-y-4 scroll-mt-24" data-testid="toc">
        <div className="flex items-center justify-between border-b border-border-card pb-2">
          <h2 id="mundarija-heading" className="font-display text-2xl font-bold text-text-primary">
            Kurs mundarijasi ({modules.length} modul, {totalLessons} dars)
          </h2>
          <span className="text-xs text-text-secondary tabular-nums">
            {doneCount} / {totalLessons} dars
          </span>
        </div>

        <div className="space-y-4">
          {modules.map((mod: any) => {
            const modLessons = allLessons.filter((l) => l.moduleId === mod.id);
            const modDone = modLessons.filter((l) => completedLessons.includes(l.id)).length;
            const isCompleted = modDone === modLessons.length && modLessons.length > 0;

            return (
              <div
                key={mod.id}
                className="bg-surface border border-border-card rounded-lg p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`mehrob flex h-11 w-9 shrink-0 items-center justify-center pt-1.5 font-display text-base font-bold ${
                        isCompleted ? 'bg-zar text-baxmal-deep' : 'bg-baxmal text-zar'
                      }`}
                    >
                      {mod.id}
                    </span>
                    <h3 className="text-lg font-bold text-text-primary">
                      {mod.title}
                    </h3>
                  </div>
                  <span className="text-xs font-bold text-text-secondary tabular-nums">
                    {modDone} / {modLessons.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 pt-1">
                  {modLessons.map((l) => {
                    const isLessonDone = completedLessons.includes(l.id);
                    return (
                      <button
                        key={l.id}
                        onClick={() => navigate(coursePath(GEOGRAFIYA_SLUG, `dars/${l.id}`))}
                        className={`text-left p-3 rounded-md border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                          isLessonDone
                            ? 'border-success-green/40 tint-success-green text-success-green'
                            : 'bg-primary-bg/60 border-border-card text-text-secondary hover:border-accent-blue/40 hover:text-text-primary'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs tabular-nums font-bold">
                          <span>{l.packageC?.sourceId ?? l.id}</span>
                          {isLessonDone && <CheckCircle2 className="w-3.5 h-3.5 text-success-green" />}
                        </div>
                        <p className="text-[15px] font-semibold leading-snug text-text-primary">
                          {l.title}
                        </p>
                        {l.packageC && (
                          <span className="text-xs text-text-secondary">
                            {l.packageC.practice.status === 'server' ? 'Mashq bor' : 'Mashq tekshiruvda'}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                {geografiyaService.getArchivedALessons(mod.id).length > 0 && (
                  <p className="text-xs text-text-secondary pt-1" data-testid={`archived-a-${mod.id}`}>
                    A paketidagi avvalgi darslar (arxiv, natijalar o‘sha darslarda qoladi):{' '}
                    {geografiyaService.getArchivedALessons(mod.id).map((l, i) => (
                      <span key={l.id}>
                        {i > 0 && ', '}
                        <button type="button" className="underline hover:text-text-primary" onClick={() => navigate(coursePath(GEOGRAFIYA_SLUG, `dars/${l.id}`))}>
                          {l.id}
                        </button>
                      </span>
                    ))}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
      </div>
    </div>
  );
}
