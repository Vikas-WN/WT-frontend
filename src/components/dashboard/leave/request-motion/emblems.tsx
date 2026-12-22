/** The picture on each kind of request. Decorative: the words next to it say the same. */

const RAYS = [0, 45, 90, 135, 180, 225, 270, 315];

export function SunEmblem() {
  return (
    <svg viewBox="0 0 40 40" className="wt-emblem size-9" aria-hidden data-request-emblem>
      <g className="wt-sun-rays" stroke="var(--color-amber-400)" strokeWidth="2.6" strokeLinecap="round">
        {RAYS.map((angle) => (
          <line key={angle} x1="20" y1="3.5" x2="20" y2="7.5" transform={`rotate(${angle} 20 20)`} />
        ))}
      </g>
      <circle cx="20" cy="20" r="8.5" fill="var(--color-amber-400)" />
    </svg>
  );
}

/** `lit`: how many of the two windows are on (one for a half day). */
export function HouseEmblem({ lit }: { lit: 0 | 1 | 2 }) {
  return (
    <svg viewBox="0 0 40 40" className="wt-emblem size-9" aria-hidden data-request-emblem>
      <path d="M27 9V5.5h4V13z" fill="var(--wt-brand)" />
      <path d="M20 4 3.5 18.5h4V35h25V18.5h4z" fill="var(--wt-brand)" stroke="var(--wt-brand)" strokeWidth="2" strokeLinejoin="round" />
      <rect className="wt-window" data-lit={lit > 0 || undefined} x="11.5" y="20.5" width="6.5" height="7.5" rx="1.2" />
      <rect className="wt-window" data-lit={lit > 1 || undefined} x="22" y="20.5" width="6.5" height="7.5" rx="1.2" />
    </svg>
  );
}
