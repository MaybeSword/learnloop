interface CobbMarkProps {
  className?: string;
}

/**
 * Original geometric mark for Cobb, Plinth's calm stone-turtle mascot.
 * Three stacked plinth blocks represent Learn -> Practice -> Retain.
 */
export function CobbMark({ className = "h-8 w-8" }: CobbMarkProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Head */}
      <circle cx="31.5" cy="24.5" r="3.5" className="fill-mineral" />
      <circle cx="32.6" cy="23.8" r="0.7" className="fill-surface" />
      {/* Tail & feet */}
      <path d="M5.5 26.5L9 24.5V27.5L5.5 26.5Z" className="fill-ink-muted" />
      <rect x="11" y="28.5" width="5" height="3.5" rx="1.5" className="fill-ink-muted" />
      <rect x="22" y="28.5" width="5" height="3.5" rx="1.5" className="fill-ink-muted" />
      {/* Three stacked plinth shell blocks: Retain (top), Practice (mid), Learn (base) */}
      <rect x="8.5" y="22.5" width="20.5" height="6" rx="2" className="fill-ink" />
      <rect x="10.5" y="16" width="16.5" height="5.5" rx="1.8" className="fill-mineral" />
      <rect x="13" y="10" width="11.5" height="5" rx="1.6" className="fill-accent" />
    </svg>
  );
}
