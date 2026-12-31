import React, { useState, useEffect } from 'react';
import ScoreArch from '../components/results/ScoreArch';
import { useParams, Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Check,
  X,
  RefreshCw,
  Home,
  Sparkles,
} from 'lucide-react';
import { mockExams, mockQuestions, mockExamResult } from '../data/attestatsiyaMocks';
import { attestatsiyaService } from '../lib/attestatsiyaService';
import { coursePath } from '../lib/courses';
import { AIMentorBlock } from '../components/AIMentorBlock';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export default function AttestatsiyaExamResult() {
  const { id, slug = 'attestatsiya' } = useParams<{ id: string; slug: string }>();
  const { user } = useAuth();
  const [showReview, setShowReview] = useState(false);
  const [tier, setTier] = useState<'free' | 'pro' | null>(null);

  useEffect(() => {
    if (!user) { setTier('free'); return; }
    supabase
      .from('profiles')
      .select('subscription_tier')
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data }) => setTier(data?.subscription_tier === 'pro' ? 'pro' : 'free'));
  }, [user]);

  // Retrieve attempt_id from query params if available
  const attemptId = new URLSearchParams(window.location.search).get('attempt_id');
  const savedResult = attemptId ? attestatsiyaService.getSavedResult(attemptId) : null;

  const exam = mockExams.find(e => e.id === id) || { title: "Mock Imtihon" };

  // Unify scores and questions review
  const score = savedResult ? savedResult.score : mockExamResult.score;

  const breakdownList = savedResult
    ? Object.entries(savedResult.domain_scores).map(([title, val]) => ({
        title,
        correct: val.correct,
        total: val.total
      }))
    : Object.entries(mockExamResult.moduleScores).map(([_, val]) => ({
        title: val.title,
        correct: val.correct,
        total: val.total
      }));

  const reviewQuestions = savedResult
    ? savedResult.answers_review
    : [];

  // Function to get color class based on score percentage
  const getProgressColor = (percent: number) => {
    if (percent >= 70) return 'bg-success-green';
    if (percent >= 40) return 'bg-accent-blue';
    return 'bg-error-red';
  };

  const getTextColor = (percent: number) => {
    if (percent >= 70) return 'text-success-green';
    if (percent >= 40) return 'text-accent-blue';
    return 'text-error-red';
  };

  return (
    <div className="space-y-8 na-sans mx-auto max-w-4xl px-4 py-8 text-left sm:px-6">
      {/* Title / Main Banner */}
      <div className="bg-surface rounded-lg border border-border-card p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-center gap-6 ">
        <div className="space-y-2 text-center sm:text-left">
          <h1 className="font-display font-bold text-4xl text-text-primary sm:text-5xl">
            {exam.title}
          </h1>
          <p className="text-base text-text-secondary">
            Topshirilgan sana: Bugun, {new Date().toLocaleDateString('uz-UZ')}
          </p>
        </div>

        <ScoreArch score={score} />
      </div>

      {/* Breakdown by Modules */}
      <div className="bg-surface rounded-lg border border-border-card p-6 sm:p-7 space-y-5">
        <div className="flex items-center space-x-2 pb-3 border-b border-border-card">
          <BookOpen className="w-5 h-5 text-accent-blue" />
          <h2 className="font-display font-bold text-lg sm:text-xl text-text-primary">
            Bo‘limlar bo‘yicha tahlil
          </h2>
        </div>

        <div className="space-y-4">
          {breakdownList.map((item, idx) => {
            const percentage = item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0;
            const colorClass = getProgressColor(percentage);
            const textColorClass = getTextColor(percentage);

            return (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between items-center text-[15px]">
                  <span className="font-semibold text-text-primary truncate pr-4">
                    {item.title}
                  </span>
                  <span className={`font-bold ${textColorClass}`}>
                    {item.correct}/{item.total} ({percentage}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden bg-progress-track">
                  <div 
                    className={`${colorClass} stitch h-full transition-all duration-500`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Redirects */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-2">
        <div className="flex gap-3 w-full sm:w-auto">
          <Link
            to={coursePath(slug)}
            className="flex-1 sm:flex-none inline-flex items-center justify-center space-x-2 border border-border-card bg-surface hover:bg-surface-hover text-text-primary px-5 py-3 rounded-md text-xs font-bold transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Asosiy sahifa</span>
          </Link>
          <Link
            to={coursePath(slug, `imtihon/${id}`)}
            className="flex-1 sm:flex-none inline-flex items-center justify-center space-x-2 border border-border-card bg-surface hover:bg-surface-hover text-text-primary px-5 py-3 rounded-md text-xs font-bold transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Qayta topshirish</span>
          </Link>
        </div>

        <button
          onClick={() => setShowReview(!showReview)}
          className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-accent-blue hover:bg-accent-hover text-accent-ink px-6 py-3 rounded-md text-xs font-bold transition-all cursor-pointer"
        >
          <span>Javoblarni ko‘rish</span>
          {showReview ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Answers Review Section */}
      {showReview && (
        <div className="space-y-6 pt-2 animate-fadeIn">
          <h3 className="font-display font-bold text-xl text-text-primary pb-3 border-b border-border-card">
            Savollar va javoblar tahlili
          </h3>

          {/* Free-tier banner */}
          {tier === 'free' && (
            <div className="rounded-lg border border-border-card p-5 bg-surface flex items-start gap-4">
              <div className="w-10 h-10 rounded-md flex items-center justify-center shrink-0 tint-accent-blue text-accent-blue">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-display font-bold text-text-primary">AI Mentor tushuntirishlari</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-md tint-gold-accent text-text-primary border border-gold-accent/50">PRO</span>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Har bir xato sababini AI Mentor bilan chuqur tahlil qilish uchun Pro tarifga o‘ting.
                </p>
                <div className="pt-1">
                  <Link to="/kurs/attestatsiya/obuna" className="inline-flex items-center gap-1.5 bg-accent-blue hover:bg-accent-hover text-accent-ink px-4 py-2 rounded-md text-xs font-bold transition-colors ">
                    Pro tarifga o‘tish
                  </Link>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {reviewQuestions.map((q, idx) => {
              const selectedAnswer = q.user_answer;
              const isCorrect = q.is_correct;

              return (
                <div 
                  key={q.question_id || idx}
                  className={`p-5 sm:p-6 rounded-lg border space-y-4 transition-colors ${
                    isCorrect 
                      ? 'tint-success-green border-success-green/20' 
                      : 'tint-error-red border-rose-500/20'
                  }`}
                >
                  {/* Question Title */}
                  <div className="flex justify-between items-start gap-4">
                    <span className="text-xs font-bold text-text-secondary ">
                      Savol {idx + 1}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-sm ${
                      isCorrect 
                        ? 'tint-success-green text-success-green' 
                        : 'tint-error-red text-error-red'
                    }`}>
                      {isCorrect ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>To‘g‘ri</span>
                        </>
                      ) : (
                        <>
                          <X className="w-3.5 h-3.5" />
                          <span>Noto‘g‘ri</span>
                        </>
                      )}
                    </span>
                  </div>

                  <h4 className="text-text-primary font-medium text-sm sm:text-base leading-relaxed whitespace-pre-line">
                    {q.text}
                  </h4>

                  {/* Input answer review */}
                  {q.question_type === 'input' ? (
                    <div className="space-y-2 text-sm">
                      <div className={`flex items-center gap-2 p-3 rounded-md border ${
                        isCorrect ? 'border-success-green text-success-green tint-success-green' : 'border-rose-500 text-error-red tint-error-red'
                      }`}>
                        <span className="font-bold">Sizning javobingiz:</span>
                        <span className="flex-grow">{q.user_answer_text || '—'}</span>
                        {isCorrect ? <Check className="w-4 h-4 flex-shrink-0" /> : <X className="w-4 h-4 flex-shrink-0" />}
                      </div>
                      {!isCorrect && (
                        <div className="flex items-center gap-2 p-3 rounded-md border border-success-green text-success-green tint-success-green">
                          <span className="font-bold">To‘g‘ri javob:</span>
                          <span className="flex-grow">{q.correct_answer_text}</span>
                          <Check className="w-4 h-4 flex-shrink-0" />
                        </div>
                      )}
                    </div>
                  ) : (
                  /* Options */
                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const wasSelected = selectedAnswer === optIdx;
                      const wasCorrect = q.correct_answer === optIdx;

                      let optStyle = "border-border-card text-text-secondary bg-surface";
                      if (wasCorrect) {
                        optStyle = "border-success-green/40 text-success-green tint-success-green font-medium";
                      } else if (wasSelected && !isCorrect) {
                        optStyle = "border-rose-500/40 text-error-red tint-error-red font-medium";
                      }

                      return (
                        <div 
                          key={optIdx} 
                          className={`flex items-center p-3 sm:p-3.5 rounded-md border text-xs sm:text-sm ${optStyle}`}
                        >
                          <span className="font-bold mr-2.5 ">{String.fromCharCode(65 + optIdx)}.</span>
                          <span className="flex-grow">{opt}</span>
                          {wasCorrect && <Check className="w-4 h-4 ml-2 flex-shrink-0 text-success-green" />}
                          {wasSelected && !isCorrect && <X className="w-4 h-4 ml-2 flex-shrink-0 text-error-red" />}
                        </div>
                      );
                    })}
                  </div>
                  )}

                  {/* Explanation */}
                  {q.explanation && (
                    <div className="bg-primary-bg p-4 rounded-md border border-border-card text-xs text-text-secondary leading-relaxed whitespace-pre-line">
                      <span className="font-bold text-text-primary block mb-1">Tushuntirish:</span>
                      {q.explanation}
                    </div>
                  )}

                  {/* AI Mentor — only for wrong answers, only for Pro subscribers */}
                  {!isCorrect && q.question_id && tier === 'pro' && (
                    <AIMentorBlock questionId={q.question_id} userAnswerIndex={typeof selectedAnswer === 'number' ? selectedAnswer : -1} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
