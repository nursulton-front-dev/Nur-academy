import { CheckCircle2, XCircle } from 'lucide-react';
import { OPTION_CODES, PASS_PERCENT, PracticeResult, splitExplanation } from '../../../lib/geografiyaPractice';
import { CQuestion } from '../../../lib/geografiyaPackageC';

type Props = {
  result: PracticeResult;
  questions: CQuestion[];
  restoredFromServer: boolean;
};

// Chrome renders 'uz-UZ' dates as "2026 M11 21"; use an explicit dd.mm.yyyy hh:mm.
const pad = (n: number) => String(n).padStart(2, '0');
const formatDate = (iso: string) => {
  const d = new Date(iso);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** Server-graded result with a per-question breakdown of the chosen option. */
export default function CReview({ result, questions, restoredFromServer }: Props) {
  const byId = new Map(questions.map((q) => [q.id, q]));
  const tone = result.passed
    ? 'bg-emerald-500/10 border-emerald-500/30'
    : 'bg-amber-500/10 border-amber-500/30';
  return (
    <section aria-labelledby="pilot-result-heading" className="space-y-4" data-testid="practice-result">
      <div className={`p-5 rounded-2xl border ${tone} space-y-1`}>
        <h4 id="pilot-result-heading" className="font-bold text-base text-text-primary">
          Natija: <span data-testid="practice-score">{result.correct}/{result.total}</span> ({result.percent}%)
        </h4>
        <p className="text-sm text-text-primary">
          {result.passed
            ? 'Dars o‘zlashtirildi.'
            : `O‘zlashtirish uchun kamida ${PASS_PERCENT}% kerak. Xatolar izohini o‘qib, qayta topshiring.`}
        </p>
        <p className="text-xs text-text-secondary" data-testid="practice-result-origin">
          Server tekshirgan: {formatDate(result.finishedAt)}
          {restoredFromServer ? ' · serverdan tiklandi' : ''}
        </p>
      </div>

      <ol className="space-y-3">
        {result.review.map((r, idx) => {
          const q = byId.get(r.questionId);
          if (!q) return null;
          const { rationale, byOption } = splitExplanation(r.explanation);
          const chosen = r.userIndex !== null ? OPTION_CODES[r.userIndex] : null;
          const correct = r.correctIndex !== null ? OPTION_CODES[r.correctIndex] : null;
          return (
            <li key={r.questionId} className="p-4 rounded-xl border border-border-card bg-primary-bg space-y-2">
              <div className="flex items-start gap-2">
                {r.isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" aria-label="To‘g‘ri" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-500 shrink-0" aria-label="Noto‘g‘ri" />
                )}
                <p className="text-sm text-text-primary whitespace-pre-line">
                  <span className="font-bold">{idx + 1}.</span> {q.stem}
                </p>
              </div>
              {q.image && <img src={q.image} alt="Savolga oid rasm" className="w-full max-h-[320px] object-contain rounded-lg bg-white border border-border-card" />}
              <p className="text-sm text-text-secondary">
                Sizning javobingiz: <strong className="text-text-primary">{chosen ?? '—'}</strong>
                {' · '}To‘g‘ri javob: <strong className="text-text-primary">{correct ?? '—'}</strong>
                {correct && <> — {q.options[OPTION_CODES.indexOf(correct as 'A')].text}</>}
              </p>
              {!r.isCorrect && chosen && byOption[chosen] && (
                <p className="text-sm text-rose-600 dark:text-rose-400">
                  <strong>{chosen} nega noto‘g‘ri:</strong> {byOption[chosen]}
                </p>
              )}
              {rationale && <p className="text-sm text-text-primary">{rationale}</p>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
