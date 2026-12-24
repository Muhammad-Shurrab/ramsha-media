import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

/** Long enough for the logo to draw, blink and settle (see the keyframes in index.html). */
const LOGO_TIME = 1900;
const LEAVE_TIME = 750;

const IntroContext = createContext(false);

/** Holds the logo loader until the content is ready, then opens the page underneath it. */
export function IntroProvider({ ready, instant, children }: { ready: boolean; instant: boolean; children: ReactNode }) {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const loader = document.getElementById('loader');
    if (!loader) {
      setEntered(true);
      return;
    }
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wait = instant ? 0 : Math.max(0, (calm ? 500 : LOGO_TIME) - performance.now());
    let removal = 0;
    const leave = window.setTimeout(() => {
      loader.classList.add('leaving');
      setEntered(true);
      removal = window.setTimeout(() => loader.remove(), LEAVE_TIME);
    }, wait);
    return () => {
      clearTimeout(leave);
      if (removal) {
        clearTimeout(removal);
        loader.remove();
      }
    };
  }, [ready, instant]);

  return <IntroContext value={entered}>{children}</IntroContext>;
}

/** True once the loader starts to leave, so the first screen can play its entrance. */
export const useEntered = (): boolean => useContext(IntroContext);
