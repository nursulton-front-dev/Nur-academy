import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PlayCircle, ListChecks, Clock, Layers, Loader2, AlertTriangle, Maximize2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { enrollmentService } from '../lib/enrollmentService';
import { ATTESTATSIYA_COURSE_ID, GEOGRAFIYA_SLUG, coursePath } from '../lib/courses';
import { userProgressService } from '../lib/userProgress';
import { DOMAIN_ORDER, domainLabel } from '../lib/domains';
import { xpService } from '../lib/xpService';
import { emitDiagnosticCompleted } from '../lib/events';
import {
  diagnosticService,
  DiagnosticQuestion,
  DiagnosticAnswer,
  DiagnosticAttempt,
  DomainCount,
  DomainResult,
  computeDomainResults,
  computeTotalScore,
  toResultsByDomain,
  generateRecommendation,
  attemptToDomainResults
} from '../lib/diagnosticService';
import { isBankAnswerCorrect } from '../lib/questionBankService';
import DiagnosticRunner, { DIAGNOSTIC_DURATION_MIN } from '../components/DiagnosticRunner';
import { primaryAction } from '../components/app/actionStyles';
import DiagnosticResultView, { AnswerReviewItem } from '../components/DiagnosticResultView';
import { useLoginRedirect } from '../hooks/useLoginRedirect';

type DiagnosticState = 'loading' | 'intro' | 'test' | 'result';

interface WrongAnswer {
  questionId: string;
  questionText: string;
  userAnswerIndex: number;
}

interface ResultData {
  totalScore: number;
  domainResults: DomainResult[];
  recommendation: string;
  finishedAt: string | null;
  wrongAnswers?: WrongAnswer[];
  answerReview?: AnswerReviewItem[];
}

export default function Diagnostic() {
  const navigate = useNavigate();
  const goToLogin = useLoginRedirect();
  const { slug = 'attestatsiya' } = useParams<{ slug: string }>();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    if (slug === GEOGRAFIYA_SLUG) {
      navigate(coursePath(GEOGRAFIYA_SLUG, 'imtihon/A'), { replace: true });
    }
  }, [slug, navigate]);

  if (slug === GEOGRAFIYA_SLUG) {
    return null;
  }

  const [state, setState] = useState<DiagnosticState>('loading');
  const [domainCounts, setDomainCounts] = useState<DomainCount[]>([]);
  const [questions, setQuestions] = useState<DiagnosticQuestion[]>([]);
  const [attempt, setAttempt] = useState<DiagnosticAttempt | null>(null);
  const [result, setResult] = useState<ResultData | null>(null);
  const [goalScore, setGoalScore] = useState<number | null>(() => userProgressService.getUserGoal());
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  // On entry: if a finished attempt exists and none is active, show its result. Else intro.
  useEffect(() => {
    if (authLoading) return;
    let active = true;
    async function bootstrap() {
      const [counts, enrollment, latest] = await Promise.all([
        diagnosticService.getDomainCounts(),
        user ? enrollmentService.getEnrollment(user.id, ATTESTATSIYA_COURSE_ID) : Promise.resolve(null),
        user ? diagnosticService.getLatestFinishedAttempt(user.id, ATTESTATSIYA_COURSE_ID) : Promise.resolve(null)
      ]);
      if (!active) return;
      setDomainCounts(counts);
      if (enrollment?.goal_score != null) setGoalScore(enrollment.goal_score);

      if (latest) {
        setResult({
          totalScore: latest.total_score,
          domainResults: attemptToDomainResults(latest),
          recommendation: latest.recommendations ?? '',
          finishedAt: latest.finished_at
        });
        setState('result');
      } else {
        setState('intro');
      }
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, [authLoading, user]);

  const startTest = async () => {
    if (starting) return;
    if (!user) {
      goToLogin();
      return;
    }
    setStarting(true);
    setStartError(null);
    try {
      // New attempt → un-dismiss the sidebar result banner so the fresh score shows.
      localStorage.removeItem(`nur_diagnostic_banner_dismissed_${user.id}`);
      const loadedQuestions = await diagnosticService.getQuestions();
      const questionIds = loadedQuestions.map((q) => q.id);
      const created = await diagnosticService.createAttempt(user.id, ATTESTATSIYA_COURSE_ID, questionIds);
      setAttempt(created);
      setQuestions(loadedQuestions);
      setResult(null);
      // Enter fullscreen for a focused test (same UX as the mock exam). Best-effort.
      document.documentElement.requestFullscreen?.().catch(() => {});
      setState('test');
    } catch (err) {
      setStartError(err instanceof Error ? err.message : 'Diagnostikani boshlab bo‘lmadi.');
    } finally {
      setStarting(false);
    }
  };

  const handleFinish = async (answers: Record<string, DiagnosticAnswer>) => {
    let domainResults: DomainResult[] = [];
    let totalScore = 0;
    let wrongAnswers: WrongAnswer[] = [];
    let answerReview: AnswerReviewItem[] = [];

    // Attempt secure server-side grading via check-answer (batch)
    let serverGraded = false;
    try {
      const batchPayload = questions.map((q) => ({
        question_id: q.id,
        user_answer: answers[q.id]
      }));

      const { data, error } = await supabase.functions.invoke('check-answer', {
        body: {
          diagnostic_attempt_id: attempt?.id,
          batch: batchPayload
        }
      });

      if (!error && data?.results) {
        serverGraded = true;
        const results = data.results as Record<string, { is_correct: boolean; correct_answer: any; explanation: string }>;
        const byDomain = new Map<string, { correct: number; total: number }>();
        let correctCount = 0;

        for (const q of questions) {
          const res = results[q.id];
          const ans = answers[q.id];
          const isInput = q.questionType === 'input';
          const given = ans !== undefined && ans !== '';
          const isCorrect = Boolean(res?.is_correct);

          if (isCorrect) correctCount++;

          const entry = byDomain.get(q.domain) ?? { correct: 0, total: 0 };
          entry.total += 1;
          if (isCorrect) entry.correct += 1;
          byDomain.set(q.domain, entry);

          if (given && !isCorrect) {
            wrongAnswers.push({
              questionId: q.id,
              questionText: q.text,
              userAnswerIndex: isInput ? -1 : Number(ans)
            });
          }

          const corrAns = res?.correct_answer;
          answerReview.push({
            questionId: q.id,
            questionText: q.text,
            options: q.options,
            userAnswerIndex: isInput || !given ? -1 : Number(ans),
            correctAnswerIndex: isInput ? -1 : (typeof corrAns === 'number' ? corrAns : -1),
            isCorrect,
            isInput,
            userAnswerText: isInput ? String(ans ?? '') : undefined,
            correctAnswerText: isInput ? String(corrAns ?? '') : undefined
          });
        }

        const orderedCodes = [
          ...DOMAIN_ORDER.filter((c) => byDomain.has(c)),
          ...Array.from(byDomain.keys()).filter((c) => !DOMAIN_ORDER.includes(c))
        ];

        domainResults = orderedCodes.map((code) => {
          const { correct, total } = byDomain.get(code)!;
          return { name: code, correct, total, percentage: total > 0 ? Math.round((correct / total) * 100) : 0 };
        });

        totalScore = typeof data.total_score === 'number' ? data.total_score : correctCount * 2;
      } else {
        throw new Error(error?.message || 'Server tekshiruvi muvaffaqiyatsiz bo‘ldi');
      }
    } catch (err) {
      console.error('check-answer batch grading failed:', err);
      alert('Natijalarni hisoblashda xatolik yuz berdi. Iltimos, qayta urinib ko‘ring.');
      return;
    }

    const recommendation = generateRecommendation(domainResults);

    // Leaving the focus/fullscreen mode as the test ends.
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});

    setResult({ totalScore, domainResults, recommendation, finishedAt: new Date().toISOString(), wrongAnswers, answerReview });
    setState('result');

    // Mirror into localStorage so legacy sidebar cards (WeakTopicsCard, etc.) keep working.
    userProgressService.setDiagnosticResult({
      score: totalScore,
      totalQuestions: questions.length,
      date: new Date().toLocaleDateString('uz-UZ'),
      strongTopics: domainResults.filter((d) => d.percentage >= 65).map((d) => domainLabel(d.name)),
      weakTopics: domainResults.filter((d) => d.percentage < 65).map((d) => domainLabel(d.name)),
      moduleScores: Object.fromEntries(
        domainResults.map((d) => [domainLabel(d.name), { correct: d.correct, total: d.total }])
      )
    });
    userProgressService.setDiagnosticCompleted(true);
    userProgressService.addPoints(50);

    if (attempt) {
      await diagnosticService.finishAttempt(attempt.id, {
        total_score: totalScore,
        results_by_domain: toResultsByDomain(domainResults),
        recommendations: recommendation
      });
    }
    if (user) {
      await enrollmentService.markDiagnosticCompleted(user.id, ATTESTATSIYA_COURSE_ID);
      // +50 XP, first diagnostic completion only.
      await xpService.addXp(user.id, 'diagnostic_complete', 50, { score: totalScore }, { once: true });
      // Tell the course sidebar to refetch and drop the "diagnostic not taken" banner.
      emitDiagnosticCompleted();
    }
  };

  /* ───────────── LOADING ───────────── */
  if (state === 'loading') {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-blue" />
      </div>
    );
  }

  /* ───────────── STATE B: TEST ───────────── */
  if (state === 'test') {
    return <DiagnosticRunner questions={questions} onFinish={handleFinish} />;
  }

  /* ───────────── STATE C: RESULT ───────────── */
  if (state === 'result' && result) {
    return (
      <DiagnosticResultView
        totalScore={result.totalScore}
        domainResults={result.domainResults}
        recommendation={result.recommendation}
        goalScore={goalScore}
        finishedAt={result.finishedAt}
        onRetake={startTest}
        retaking={starting}
        wrongAnswers={result.wrongAnswers}
        answerReview={result.answerReview}
      />
    );
  }

  /* ───────────── STATE A: INTRO ───────────── */
  const totalQuestions = domainCounts.reduce((acc, d) => acc + d.count, 0);
  const params = [
    { icon: ListChecks, label: 'Savollar', value: `${totalQuestions} ta` },
    { icon: Layers, label: 'Mavzular', value: `${domainCounts.length} ta` },
    { icon: Clock, label: 'Vaqt', value: `${DIAGNOSTIC_DURATION_MIN} daqiqa` },
  ];
  return (
    <div className="na-sans mx-auto w-full max-w-[1440px] px-4 py-5 text-left sm:px-6 sm:py-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8">
        {/* Left: what the test is, its parameters, the timer warning right before the start button. */}
        <section aria-labelledby="diag-title" className="flex flex-col">
          <h1 id="diag-title" className="text-3xl font-extrabold leading-tight tracking-tight text-text-primary sm:text-[2.5rem]">
            Diagnostika testi
          </h1>
          <p className="mt-2 max-w-[60ch] text-base leading-relaxed text-text-secondary sm:text-lg">
            Boshlangʻich bilimingizni aniqlab, oʻrganish rejangizni tuzib olasiz.
          </p>

          <dl className="mt-5 grid grid-cols-3 gap-3">
            {params.map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-2xl border border-border-card bg-surface px-4 py-3">
                <dt className="flex items-center gap-1.5 text-sm font-semibold text-text-secondary">
                  <Icon className="h-4 w-4 text-progress" aria-hidden /> {label}
                </dt>
                <dd className="mt-1 text-xl font-extrabold text-text-primary tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 rounded-2xl border border-cta/35 bg-cta/[0.08] p-4" role="note">
            <p className="flex items-center gap-2 text-sm font-bold text-text-primary">
              <AlertTriangle className="h-5 w-5 shrink-0 text-warning-amber" aria-hidden /> Boshlashdan oldin
            </p>
            <ul className="mt-2 space-y-1.5 text-[15px] text-text-secondary">
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-progress" aria-hidden />
                <span>Taymer boshlangach toʻxtamaydi — sahifani yopmang.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Maximize2 className="mt-0.5 h-4 w-4 shrink-0 text-progress" aria-hidden />
                <span>Test <strong className="text-text-primary">toʻliq ekran</strong> rejimida ochiladi.</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={startTest}
            disabled={starting || totalQuestions === 0}
            className={`${primaryAction} mt-5 w-full px-8 py-4 text-base sm:w-auto sm:self-start`}
          >
            {starting ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <PlayCircle className="h-5 w-5" aria-hidden />}
            {starting ? 'Yuklanmoqda…' : 'Diagnostikani boshlash'}
          </button>
        </section>

        {/* Right: composition, one row per topic with its own question count. */}
        <section aria-labelledby="diag-composition" className="rounded-2xl border border-border-card bg-surface p-4 sm:p-5">
          <h2 id="diag-composition" className="text-lg font-extrabold text-text-primary">Test tarkibi</h2>
          <ol className="mt-3 divide-y divide-border-card">
            {domainCounts.map((domain, idx) => (
              <li key={domain.domain} className="flex items-center justify-between gap-3 py-2.5">
                <span className="flex min-w-0 items-center gap-3">
                  <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-progress-soft text-sm font-bold text-progress-strong">
                    {idx + 1}
                  </span>
                  <span className="text-[15px] font-semibold text-text-primary">{domainLabel(domain.domain)}</span>
                </span>
                <span className="shrink-0 text-[15px] font-semibold text-text-secondary tabular-nums">{domain.count} ta savol</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
