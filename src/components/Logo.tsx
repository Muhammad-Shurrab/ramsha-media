/**
 * The letter ra is the lower lid of an eye, and the play button is its pupil.
 * The upper lid is drawn in the eye's own axis, so mirroring it lands it exactly on the curve of the letter: a blink.
 * The loader in index.html draws the same shapes before any JavaScript arrives.
 */
export function LogoMark({ className = 'size-9' }: { className?: string }) {
  return (
    <svg className={`eye ${className}`} viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false">
      <path d="M54 8V22A32 32 0 0 1 22 54H8" stroke="currentColor" strokeWidth="11" />
      <g transform="translate(31.4 31.4) rotate(-45)">
        <g className="pupil"><path transform="rotate(45) scale(1.02)" d="M-4.6 -9.1 7.6 -1.8a2.1 2.1 0 0 1 0 3.6L-4.6 9.1a2.1 2.1 0 0 1-3.2-1.8V-7.3a2.1 2.1 0 0 1 3.2-1.8Z" fill="var(--mark-dot, var(--color-coral))" /></g>
        <g className="lid"><path d="M-22.2 -8.9A32 32 0 0 1 22.2 -8.9" stroke="var(--mark-lid, #12998e)" strokeWidth="7" strokeLinecap="round" /></g>
      </g>
    </svg>
  );
}

/** Both words on one line. The letter shapes live once, as symbols in index.html. */
export function LogoWord({ className = 'h-7' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 -232 1342 306" fill="currentColor" aria-hidden="true" focusable="false">
      <use href="#brand-word" x="621" y="-232" width="721" height="306" />
      <use href="#brand-sub" x="0" y="-232" width="559" height="306" opacity=".62" />
    </svg>
  );
}

/** Header logo. The second word steps aside on phones, where the order and menu buttons need the room. */
export function Logo({ className = '' }: { className?: string }) {
  const word = 'h-[1.95rem] w-auto max-[22rem]:h-[1.6rem]';
  return (
    <span className={`inline-flex items-center gap-2.5 text-ink ${className}`}>
      <LogoMark className="size-9 max-[22rem]:size-8" />
      <span className="flex gap-1.5" aria-hidden="true">
        <svg className={word} viewBox="0 0 721 306" fill="currentColor" focusable="false"><use href="#brand-word" width="721" height="306" /></svg>
        <svg className={`${word} opacity-60 max-[30rem]:hidden`} viewBox="0 0 559 306" fill="currentColor" focusable="false"><use href="#brand-sub" width="559" height="306" /></svg>
      </span>
    </span>
  );
}
