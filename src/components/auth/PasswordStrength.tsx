import React from 'react';
import { Check } from 'lucide-react';
import { estimatePasswordStrength } from '../../lib/passwordStrength';

/**
 * Rule + live counter under a new-password field. The minimum is visible
 * before typing; the strength meter appears once the minimum is met.
 */
export default function PasswordStrength({ password, minLength }: { password: string; minLength: number }) {
  const count = [...password].length;
  const met = count >= minLength;
  const s = met ? estimatePasswordStrength(password) : null;
  return (
    <div className="space-y-1.5">
      <p className={met ? 'text-success-green' : undefined}>
        {met && <Check className="mr-1 inline h-3.5 w-3.5 align-[-2px]" aria-hidden />}
        Kamida {minLength} ta belgi
        {count > 0 && <span className="tabular-nums"> — hozir {count} ta</span>}. Bir nechta soʻzdan iborat ibora eslab qolish oson.
      </p>
      {s && (
        <>
          <div className="grid grid-cols-4 gap-1.5" aria-hidden>
            {[1, 2, 3, 4].map((seg) => (
              <span key={seg} className={`h-1.5 rounded-full ${s.score >= seg ? s.barColor : 'bg-progress-track'}`} />
            ))}
          </div>
          <p>
            <span className={`font-semibold ${s.colorClass}`}>{s.labelUz}.</span> {s.feedbackUz}
          </p>
        </>
      )}
    </div>
  );
}
