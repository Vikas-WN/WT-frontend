/** A single fan silhouette under two folds keeps the edges seamless at small sizes. */
export function WebTrakMark({ className }: { className?: string }) {
  return (
    <svg width="32" height="28" viewBox="0 0 177 155" className={className} aria-hidden="true" focusable="false">
      <path fill="var(--wt-mark-light)" d="M0 104 15.5 13 60 37.5 88.5 0 117 37.5 161.5 13 177 104 88.5 155Z" />
      <path fill="var(--wt-mark-mid)" d="M31.5 76 60 37.5 88.5 53.5 117 37.5 145.5 76 88.5 155Z" />
      <path fill="var(--wt-mark-deep)" d="M73.5 62 88.5 53.5 103.5 62 88.5 155Z" />
    </svg>
  );
}
