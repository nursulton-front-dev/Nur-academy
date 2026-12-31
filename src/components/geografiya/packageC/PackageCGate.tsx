import { useEffect, useState } from 'react';
import { isPackageCPreviewBuild, loadPackageC } from '../../../lib/geografiyaPackageC';

type GateState = 'loading' | 'ready' | 'error';

/**
 * Waits until the package C documents are delivered (signed-in, RLS-checked) before rendering
 * Geografiya screens, so synchronous getters always see the same content. Outside a preview
 * build it renders the children at once (package A, as before).
 */
export default function PackageCGate({ children }: { children: unknown }) {
  const [state, setState] = useState<GateState>(isPackageCPreviewBuild() ? 'loading' : 'ready');
  const [message, setMessage] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!isPackageCPreviewBuild()) return;
    let active = true;
    setState('loading');
    loadPackageC()
      .then(() => active && setState('ready'))
      .catch((e: unknown) => {
        if (!active) return;
        setMessage(e instanceof Error ? e.message : 'Kurs materiallarini yuklab bo‘lmadi.');
        setState('error');
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  if (state === 'ready') return <>{children}</>;
  if (state === 'error') {
    return (
      <div role="alert" className="max-w-xl mx-auto my-16 rounded-lg border border-border-card bg-surface p-6 space-y-3 text-left">
        <p className="text-base font-bold text-text-primary">Kurs materiallari yuklanmadi</p>
        <p className="text-sm text-text-secondary">{message}</p>
        <button type="button" onClick={() => setAttempt((n) => n + 1)} className="rounded-md bg-accent-blue px-4 py-2.5 text-sm font-bold text-accent-ink">
          Qayta urinish
        </button>
      </div>
    );
  }
  return (
    <div role="status" aria-live="polite" className="flex justify-center items-center min-h-[40vh] text-sm text-text-secondary">
      Kurs materiallari yuklanmoqda…
    </div>
  );
}
