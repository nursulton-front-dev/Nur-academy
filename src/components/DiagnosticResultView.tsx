import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Target, Lightbulb, RefreshCw, BookOpen, XCircle, CheckCircle2, ListChecks, ChevronDown } from 'lucide-react';
import { DomainResult } from '../lib/diagnosticService';
import { domainLabel } from '../lib/domains';
import { primaryAction, secondaryAction } from './app/actionStyles';
import ScoreArch from './results/ScoreArch';
import { AIMentorBlock } from './AIMentorBlock';

export interface WrongAnswerReview {
  questionId: string;
  questionText: string;
  userAnswerIndex: number;
}

// Full per-question review (every question, right or wrong) — mirrors the mock
// exam result breakdown so students can study their answers.
export interface AnswerReviewItem {
  questionId: string;
  questionText: string;
  options: string[];
  userAnswerIndex: number; // -1 = unanswered or input question
  correctAnswerIndex: number; // -1 for input questions
  isCorrect: boolean;
  isInput?: boolean;
  userAnswerText?: string;
  correctAnswerText?: string;
}

interface DiagnosticResultViewProps {
  totalScore: number; // out of 100
  domainResults: DomainResult[];
  recommendation: string;
  goalScore: number | null;
  finishedAt?: string | null;
  onRetake?: () => void; // when provided, renders an action button instead of a link
  retaking?: boolean;
  wrongAnswers?: WrongAnswerReview[]; // fresh completion only — drives the AI Mentor review
  answerReview?: AnswerReviewItem[]; // full per-question breakdown (correct + wrong)
}

const BAND = {
  strong: 'var(--color-success-green)',
  mid: 'var(--color-progress)',
  weak: 'var(--color-error-red)',
};

// Domain bar color by performance band.
function barColor(percentage: number): string {
  if (percentage >= 70) return BAND.strong;
  if (percentage >= 40) return BAND.mid;
  return BAND.weak;
}

// Highest attestation level reachable at the current score.
function achievableLevel(score: number): string {
  if (score >= 86) return '86+ — Yuqori natija';
  if (score >= 80) return '80+ — Oliy toifa';
  if (score >= 70) return '70+ — Birinchi toifa';
  if (score >= 55) return '55+ — Attestatsiyadan o‘tish';
  return '55+ dan past';
}

export default function DiagnosticResultView({
  totalScore,
  domainResults,
  recommendation,
  goalScore,
  finishedAt,
  onRetake,
  retaking = false,
  wrongAnswers,
  answerReview
}: DiagnosticResultViewProps) {
  const meetsGoal = goalScore != null && totalScore >= goalScore;
  const pointsToGoal = goalScore != null ? Math.max(0, goalScore - totalScore) : 0;
  const [reviewOpen, setReviewOpen] = useState(false);
  const correctCount = answerReview?.filter((a) => a.isCorrect).length ?? 0;

  return (
    <div className="space-y-8 na-sans mx-auto max-w-4xl px-4 py-8 text-left">
      {/* Score banner */}
      <div className="flex flex-col items-center justify-between gap-6 rounded-lg border border-border-card bg-surface p-6 sm:flex-row sm:p-8">
        <div className="space-y-3 text-center sm:text-left relative z-10">
          <h1 className="font-display font-bold text-4xl text-text-primary sm:text-5xl">Diagnostika natijasi</h1>
          {finishedAt && (
            <p className="text-base text-text-secondary">
              Topshirilgan sana: {new Date(finishedAt).toLocaleDateString('uz-UZ')}
            </p>
          )}
          {/* Goal prognosis */}
          <div className="space-y-1.5 pt-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-accent-blue tint-accent-blue px-3 py-1.5 rounded-sm">
              <Target className="w-3.5 h-3.5" />
              <span>Erishish mumkin: {achievableLevel(totalScore)}</span>
            </div>
            {goalScore != null && (
              <p className={`text-sm font-bold ${meetsGoal ? 'text-success-green' : 'text-warning-amber'}`}>
                {meetsGoal
                  ? 'Maqsadingizga erishdingiz!'
                  : `Maqsadingizgacha ${pointsToGoal} ball qoldi`}
              </p>
            )}
          </div>
        </div>

        <ScoreArch score={totalScore} />
      </div>

      {/* Domain breakdown */}
      <div className="bg-surface border border-border-card rounded-lg p-6 sm:p-8 text-left space-y-5">
        <div className="flex items-center space-x-2 pb-3 border-b border-border-card/50">
          <BookOpen className="w-5 h-5 text-accent-blue" />
          <h3 className="font-display font-bold text-2xl text-text-primary">Bo‘limlar bo‘yicha tahlil</h3>
        </div>

        <div className="space-y-4">
          {domainResults.map((d) => (
            <div key={d.name} className="space-y-1.5">
              <div className="flex justify-between items-center gap-3 text-[15px]">
                <span className="font-semibold text-text-primary truncate">{domainLabel(d.name)}</span>
                <span className="font-bold text-text-secondary shrink-0">
                  {d.correct} / {d.total}, <span className="text-text-primary">{d.percentage}%</span>
                </span>
              </div>
              <div className="w-full h-2.5 overflow-hidden bg-progress-track">
                <div
                  className="stitch h-full transition-all duration-700 ease-out"
                  style={{ width: `${Math.max(3, d.percentage)}%`, backgroundColor: barColor(d.percentage) }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-2 text-xs font-semibold text-text-secondary">
          <span className="flex items-center gap-1.5"><span className="h-3 w-3" style={{ backgroundColor: BAND.strong }} /> ≥ 70% kuchli</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3" style={{ backgroundColor: BAND.mid }} /> 40–70% oʻrtacha</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3" style={{ backgroundColor: BAND.weak }} /> &lt; 40% zaif</span>
        </div>
      </div>

      {/* Recommendation */}
      <div className="tint-accent-blue border border-accent-blue/25 rounded-lg p-6 text-left space-y-3">
        <div className="flex items-center space-x-2">
          <Lightbulb className="w-5 h-5 text-accent-blue" />
          <h3 className="font-display font-bold text-2xl text-text-primary">Tavsiya</h3>
        </div>
        <p className="text-sm text-text-secondary leading-relaxed">{recommendation}</p>
      </div>

      {/* Wrong-answer review with AI Mentor (fresh completion only) */}
      {wrongAnswers && wrongAnswers.length > 0 && (
        <div className="bg-surface border border-border-card rounded-lg p-6 text-left space-y-4">
          <div className="flex items-center space-x-2">
            <XCircle className="w-5 h-5 text-error-red" />
            <h3 className="font-display font-bold text-2xl text-text-primary">Xatolar ustida ishlash</h3>
          </div>
          <div className="space-y-5">
            {wrongAnswers.map((w) => (
              <div key={w.questionId} className="space-y-2.5">
                <p className="text-sm font-semibold text-text-primary">{w.questionText}</p>
                <AIMentorBlock questionId={w.questionId} userAnswerIndex={w.userAnswerIndex} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Full per-question answer review (collapsible) */}
      {answerReview && answerReview.length > 0 && (
        <div className="bg-surface border border-border-card rounded-lg text-left overflow-hidden">
          <button
            onClick={() => setReviewOpen((v) => !v)}
            className="w-full flex items-center justify-between gap-3 p-6 cursor-pointer hover:bg-surface-hover transition-colors"
          >
            <div className="flex items-center gap-2 min-w-0">
              <ListChecks className="w-5 h-5 text-accent-blue shrink-0" />
              <h3 className="font-display font-bold text-2xl text-text-primary truncate">Javoblar tahlili</h3>
              <span className="text-xs font-bold text-text-secondary shrink-0">
                ({correctCount} / {answerReview.length} to‘g‘ri)
              </span>
            </div>
            <ChevronDown className={`w-5 h-5 text-text-secondary shrink-0 transition-transform ${reviewOpen ? 'rotate-180' : ''}`} />
          </button>

          {reviewOpen && (
            <div className="px-4 sm:px-6 pb-6 space-y-4">
              {answerReview.map((q, idx) => (
                <div key={q.questionId} className="border border-border-card bg-surface/60 rounded-lg p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    {q.isCorrect ? (
                      <CheckCircle2 className="w-4.5 h-4.5 text-success-green shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4.5 h-4.5 text-error-red shrink-0 mt-0.5" />
                    )}
                    <p className="text-sm font-semibold text-text-primary leading-snug">
                      <span className="text-text-secondary">{idx + 1}. </span>{q.questionText}
                    </p>
                  </div>

                  {q.isInput ? (
                    <div className="pl-7 space-y-1.5 text-sm">
                      <p className={q.isCorrect ? 'text-success-green' : 'text-error-red'}>
                        Sizning javobingiz: <strong>{q.userAnswerText || '—'}</strong>
                      </p>
                      {!q.isCorrect && (
                        <p className="text-success-green">To‘g‘ri javob: <strong>{q.correctAnswerText || '—'}</strong></p>
                      )}
                    </div>
                  ) : (
                    <div className="pl-7 space-y-1.5">
                      {q.options.map((opt, oi) => {
                        const isCorrectOpt = oi === q.correctAnswerIndex;
                        const isUserOpt = oi === q.userAnswerIndex;
                        let cls = 'border-border-card text-text-secondary';
                        if (isCorrectOpt) cls = 'border-emerald-500/40 tint-emerald-500 text-success-green font-semibold';
                        else if (isUserOpt && !q.isCorrect) cls = 'border-rose-500/40 tint-rose-500 text-error-red font-semibold';
                        return (
                          <div key={oi} className={`flex items-center gap-2.5 text-sm px-3 py-2 rounded-lg border ${cls}`}>
                            <span className="text-xs font-bold shrink-0">{String.fromCharCode(65 + oi)}</span>
                            <span className="leading-snug">{opt}</span>
                            {isCorrectOpt && <CheckCircle2 className="w-4 h-4 ml-auto shrink-0 text-success-green" />}
                            {isUserOpt && !q.isCorrect && <XCircle className="w-4 h-4 ml-auto shrink-0 text-error-red" />}
                          </div>
                        );
                      })}
                      {q.userAnswerIndex === -1 && (
                        <p className="text-xs text-text-secondary italic">Javob berilmagan</p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-2">
        {onRetake ? (
          <button
            onClick={onRetake}
            disabled={retaking}
            className={`${secondaryAction} w-full px-6 sm:w-auto`}
          >
            <RefreshCw className="w-4 h-4" />
            <span>{retaking ? 'Boshlanmoqda...' : 'Qayta topshirish'}</span>
          </button>
        ) : (
          <Link
            to="/attestatsiya/diagnostika"
            className={`${secondaryAction} w-full px-6 sm:w-auto`}
          >
            <RefreshCw className="w-4 h-4" />
            <span>Qayta topshirish</span>
          </Link>
        )}

        <Link
          to="/attestatsiya"
          className={`${primaryAction} w-full sm:w-auto`}
        >
          <span>Darslarga o‘tish</span>
        </Link>
      </div>
    </div>
  );
}
