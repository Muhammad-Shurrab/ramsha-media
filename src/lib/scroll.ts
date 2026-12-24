import Lenis from 'lenis';

let lenis: Lenis | null = null;

/** Eased wheel scrolling for mouse users. Touch and reduced-motion visitors keep the native scroll. */
export function startSmoothScroll(): () => void {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || calm) return () => {};
  const instance = new Lenis({ autoRaf: true, lerp: 0.13, prevent: (node) => node.closest('dialog, [data-native-scroll]') !== null });
  lenis = instance;
  return () => {
    instance.destroy();
    lenis = null;
  };
}

export function scrollToTop(): void {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo({ top: 0, behavior: 'instant' });
}

const HEADER_OFFSET = 96;
export function scrollToElement(el: HTMLElement): void {
  if (lenis) lenis.scrollTo(el, { offset: -HEADER_OFFSET });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET, behavior: 'smooth' });
}

export function lockScroll(locked: boolean): void {
  document.documentElement.style.overflow = locked ? 'hidden' : '';
  if (locked) lenis?.stop();
  else lenis?.start();
}
