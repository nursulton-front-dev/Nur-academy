import React from 'react';
import type { SubjectId } from '../../lib/subjects';

/**
 * One cover per discipline, each a different Uzbek craft, so a subject is
 * recognisable everywhere (catalog, cabinet, course home):
 *   informatika — koshin, carved Samarkand tile: geometry and algorithm
 *   geografiya  — suzani, the embroidered garden and its suns
 *   ona tili    — atlas, warp-dyed silk
 *   other       — zardoʻzi, gold thread on velvet
 * The craft shows through a mehrob arch. Sources: public/brand/CREDITS.md.
 */
const CRAFT: Record<SubjectId, { image: string; ground: string }> = {
  informatika: { image: '/brand/cover-koshin.webp', ground: '#12343f' },
  geografiya: { image: '/brand/cover-suzani.webp', ground: '#8e1530' },
  'ona-tili': { image: '/brand/cover-atlas.webp', ground: '#1d1326' },
  other: { image: '/brand/cover-zardoz.webp', ground: '#360818' },
};

interface SubjectCoverProps {
  subject: SubjectId;
  /** arch: craft inside a mehrob opening. fill: craft edge to edge (thumbnails, banners). */
  layout?: 'arch' | 'fill';
  className?: string;
  /** Accessible name; omit when the cover sits next to the course title. */
  label?: string;
  children?: React.ReactNode;
}

export default function SubjectCover({ subject, layout = 'fill', className = '', label, children }: SubjectCoverProps) {
  const craft = CRAFT[subject];
  const photo = { backgroundImage: `url(${craft.image})` };
  return (
    <div
      className={`relative isolate overflow-hidden ${className}`}
      style={{ backgroundColor: craft.ground, ...(layout === 'fill' ? photo : null), backgroundSize: 'cover', backgroundPosition: 'center' }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label || children ? undefined : true}
      data-subject={subject}
    >
      {layout === 'arch' && (
        <>
          <span aria-hidden className="absolute inset-0 -z-10 bg-cover bg-center opacity-25" style={photo} />
          <span aria-hidden className="mehrob absolute bottom-0 left-1/2 top-[9%] aspect-[4/5] min-h-0 -translate-x-1/2 bg-zar" />
          <span aria-hidden className="mehrob absolute -bottom-1 left-1/2 top-[calc(9%+7px)] aspect-[4/5] min-h-0 -translate-x-1/2 bg-cover bg-center" style={photo} />
        </>
      )}
      {children && <div className="relative z-10 h-full">{children}</div>}
    </div>
  );
}
