import { useState } from 'react';
import { reportMentorAnswer } from '../../lib/mentorService';

/** "This is wrong" under an AI answer. Says what is sent before it is sent. */
export default function ReportAnswer({ requestId, question, answer }: { requestId: string; question: string; answer: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');

  if (state === 'sent') return <p role="status" className="text-sm text-text-secondary">Rahmat, javob mualliflarga yuborildi.</p>;
  return (
    <button
      type="button"
      disabled={state === 'sending'}
      title="Savol va javob matni kurs mualliflariga yuboriladi"
      onClick={async () => {
        setState('sending');
        setState((await reportMentorAnswer(requestId, question, answer)) ? 'sent' : 'failed');
      }}
      className="text-sm text-text-secondary underline decoration-border-strong underline-offset-4 hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      {state === 'failed' ? 'Yuborilmadi, qayta urinish' : 'Javobda xato bor'}
    </button>
  );
}
