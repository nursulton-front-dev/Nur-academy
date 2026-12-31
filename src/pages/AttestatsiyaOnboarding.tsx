import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Medal,
  Award,
  Trophy,
  Clock,
  ListChecks,
  PlayCircle,
  type LucideIcon
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { enrollmentService } from '../lib/enrollmentService';
import { ATTESTATSIYA_COURSE_ID, ATTESTATSIYA_GOAL_OPTIONS } from '../lib/courses';
import { useLoginRedirect } from '../hooks/useLoginRedirect';

const GOAL_ICONS: Record<number, LucideIcon> = {
  55: ShieldCheck,
  70: Medal,
  80: Award,
  86: Trophy
};

export default function AttestatsiyaOnboarding() {
  const navigate = useNavigate();
  const goToLogin = useLoginRedirect();
  const { user, loading: authLoading } = useAuth();

  const [step, setStep] = useState<1 | 2>(1);
  const [selectedGoal, setSelectedGoal] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  // Onboarding requires an authenticated enrollment — bounce guests to login.
  useEffect(() => {
    if (!authLoading && !user) {
      goToLogin({ replace: true });
    }
  }, [authLoading, user, navigate]);

  const handleContinue = async () => {
    if (selectedGoal === null || !user || saving) return;
    setSaving(true);
    try {
      await enrollmentService.ensureEnrollment(user.id, ATTESTATSIYA_COURSE_ID);
      await enrollmentService.setGoal(user.id, ATTESTATSIYA_COURSE_ID, selectedGoal);
      setStep(2);
    } finally {
      setSaving(false);
    }
  };

  const finishOnboarding = async (destination: string) => {
    if (!user || saving) return;
    setSaving(true);
    try {
      await enrollmentService.completeOnboarding(user.id, ATTESTATSIYA_COURSE_ID);
      navigate(destination);
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-blue" />
      </div>
    );
  }

  return (
    <div className="na-sans flex items-start justify-center px-4 py-10 sm:py-16">
      <div className="w-full max-w-3xl space-y-8">

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-3">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center gap-3">
              <span
                className={`mehrob flex h-10 w-8 items-center justify-center pt-1.5 font-display text-base font-bold transition-colors ${
                  step >= s
                    ? 'bg-baxmal text-zar'
                    : 'bg-surface-muted text-text-secondary'
                }`}
              >
                {s}
              </span>
              {s === 1 && (
                <span className={`h-0.5 w-10 transition-all ${step > 1 ? 'bg-zar' : 'bg-border-card'}`} />
              )}
            </div>
          ))}
        </div>

        {/* ───────────── STEP 1: GOAL SELECTION ───────────── */}
        {step === 1 && (
          <div className="bg-surface border border-border-card rounded-lg p-6 sm:p-10 relative overflow-hidden space-y-8">

            <div className="space-y-3 relative z-10">
              <h1 className="text-4xl sm:text-5xl font-display font-bold text-text-primary ">
                Maqsadingizni tanlang
              </h1>
              <p className="text-text-secondary text-base leading-relaxed max-w-xl">
                Attestatsiyada erishmoqchi boʻlgan natijangizni belgilang — biz oʻquv rejangizni shu maqsadga moslab boramiz.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10">
              {ATTESTATSIYA_GOAL_OPTIONS.map((option) => {
                const Icon = GOAL_ICONS[option.value] ?? Award;
                const isSelected = selectedGoal === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setSelectedGoal(option.value)}
                    className={`group text-left p-5 rounded-lg border transition-all flex items-start gap-4 cursor-pointer ${
                      isSelected
                        ? 'tint-accent-blue border-accent-blue'
                        : 'bg-primary-bg/50 border-border-card hover:bg-surface-hover hover:border-accent-blue/35'
                    }`}
                  >
                    <div
                      className={`w-11 h-11 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-accent-blue text-accent-ink'
                          : 'tint-accent-blue text-accent-blue group-hover:bg-accent-blue/15'
                      }`}
                    >
                      <Icon className="w-5.5 h-5.5" />
                    </div>
                    <div className="space-y-0.5 min-w-0">
                      <p className={`text-lg font-display font-bold ${isSelected ? 'text-accent-blue' : 'text-text-primary group-hover:text-accent-blue'}`}>
                        {option.title}
                      </p>
                      <p className="text-sm text-text-secondary font-medium">{option.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end relative z-10">
              <button
                type="button"
                onClick={handleContinue}
                disabled={selectedGoal === null || saving}
                className="inline-flex items-center justify-center gap-2 bg-accent-blue text-accent-ink px-8 py-3.5 rounded-md font-bold text-sm hover:bg-accent-blue/95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>{saving ? 'Saqlanmoqda...' : 'Davom etish'}</span>
              </button>
            </div>
          </div>
        )}

        {/* ───────────── STEP 2: DIAGNOSTIC OFFER ───────────── */}
        {step === 2 && (
          <div className="bg-surface border border-border-card rounded-lg p-6 sm:p-10 relative overflow-hidden space-y-8">

            <div className="space-y-3 relative z-10">
              <h1 className="text-3xl sm:text-4xl font-display font-bold text-text-primary ">
                Boshlang‘ich bilimingizni tekshirasizmi?
              </h1>
              <p className="text-text-secondary text-base leading-relaxed max-w-xl">
                50 ta savol, 120 daqiqa. Diagnostika orqali zaif mavzularni aniqlab, o‘rganish rejangizni tuzib olasiz.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10">
              <div className="flex items-center gap-3 bg-primary-bg/60 border border-border-card/50 rounded-lg p-4">
                <ListChecks className="w-5 h-5 text-accent-blue shrink-0" />
                <div>
                  <p className="text-sm font-bold text-text-primary">50 ta savol</p>
                  <p className="text-sm text-text-secondary">Barcha 8 ta modul bo‘yicha</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-primary-bg/60 border border-border-card/50 rounded-lg p-4">
                <Clock className="w-5 h-5 text-accent-blue shrink-0" />
                <div>
                  <p className="text-sm font-bold text-text-primary">120 daqiqa</p>
                  <p className="text-sm text-text-secondary">Haqiqiy attestatsiya vaqti bilan bir xil</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 relative z-10 pt-2">
              <button
                type="button"
                onClick={() => finishOnboarding('/attestatsiya/diagnostika')}
                disabled={saving}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-accent-blue text-accent-ink px-6 py-4 rounded-md font-bold text-sm hover:bg-accent-blue/95 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <PlayCircle className="w-5 h-5" />
                <span>Diagnostikani boshlash</span>
              </button>
              <button
                type="button"
                onClick={() => finishOnboarding('/attestatsiya')}
                disabled={saving}
                className="flex-1 inline-flex items-center justify-center gap-2 border border-border-card bg-surface hover:bg-surface-hover text-text-primary px-6 py-4 rounded-md font-bold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>Keyinroq o‘tish</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
