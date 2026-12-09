import { BookOpen, Download, FileText, Image as ImageIcon, Link as LinkIcon } from 'lucide-react';
import { CLesson, CMaterial } from '../../../lib/geografiyaPackageC';
import { useAsset } from './useAsset';

const ICONS = { figure: ImageIcon, data: Download, source: BookOpen, spec: FileText } as const;
const LABEL = { figure: 'Rasm', data: 'Ma’lumot jadvali', source: 'Manba', spec: 'Spetsifikatsiya' } as const;

function MaterialItem({ m }: { m: CMaterial }) {
  const asset = useAsset(m.href);
  const href = asset.url;
  const Icon = ICONS[m.kind as keyof typeof ICONS] ?? LinkIcon;
  const body = (
    <>
      <Icon className="w-5 h-5 text-accent-blue shrink-0 mt-0.5" aria-hidden />
      <span className="min-w-0">
        <span className="block text-xs font-bold uppercase tracking-wider text-text-secondary">{LABEL[m.kind as keyof typeof LABEL] ?? m.kind}</span>
        <span className="block text-sm text-text-primary break-words">{m.title}</span>
      </span>
    </>
  );
  const cls = 'flex gap-3 rounded-xl border border-border-card bg-surface p-3';
  if (!href) return <div className={`${cls} opacity-80`}>{body}{asset.error && <span className="sr-only">{asset.error}</span>}</div>;
  return (
    <>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        {...(m.kind === 'data' ? { download: asset.filename ?? '' } : {})}
        className={`${cls} hover:border-accent-blue/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-blue`}
      >
        {body}
      </a>
    </>
  );
}

/** Learner materials only: figures, data tables, sources, the official spec. No keys, no teacher files. */
export default function CMaterials({ lesson }: { lesson: CLesson }) {
  return (
    <section aria-labelledby="materials-heading" className="space-y-3" data-testid="materials">
      <h2 id="materials-heading" className="text-xl font-serif font-extrabold text-text-primary">Materiallar</h2>
      <ul className="grid gap-2 sm:grid-cols-2">
        {lesson.materials.map((m, i) => (
          <li key={`${m.kind}-${i}`}>
            <MaterialItem m={m} />
          </li>
        ))}
      </ul>
    </section>
  );
}
