import { type Ref, useImperativeHandle, useRef, useState } from 'react';
import reel from '@/assets/photos/reel.mp4';

export const REEL_SECONDS = 4.4;
/** Where the edit cuts, as a share of the whole reel: beans, tamping, espresso, the pour. */
const CUTS = [0, 0.8, 1.6, 2.4].map((s) => s / REEL_SECONDS);
export const cutAt = (share: number) => Math.max(0, CUTS.findLastIndex((c) => share >= c));

export interface ReelHandle {
  /** Follow a position between 0 and 1. The file is only fetched on the first call. Returns the position really on screen, for captions. */
  sync: (share: number, playing: boolean) => number;
  stop: () => void;
}

/** Visitors who asked their browser to save data keep the still photo. */
const SAVE_DATA = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/** A short edited reel. Invisible until it really plays, so the photo behind it is always the fallback. */
export function ReelVideo({ ref, className = '' }: { ref: Ref<ReelHandle>; className?: string }) {
  const el = useRef<HTMLVideoElement>(null);
  const [wanted, setWanted] = useState(false);
  const [shown, setShown] = useState(false);

  useImperativeHandle(ref, () => ({
    sync(share, playing) {
      if (SAVE_DATA) return 1;
      setWanted(true);
      const v = el.current;
      if (!v || v.readyState < 2) return 1;
      const at = share * REEL_SECONDS;
      if (Math.abs(v.currentTime - at) > (playing ? 0.3 : 0.04)) v.currentTime = Math.min(at, REEL_SECONDS - 0.05);
      // Autoplay can be refused (battery saver); the still photo simply stays.
      if (playing && v.paused) v.play().catch(() => {});
      if (!playing && !v.paused) v.pause();
      setShown(true);
      return v.currentTime / REEL_SECONDS;
    },
    stop() {
      el.current?.pause();
      setShown(false);
    },
  }), []);

  return (
    <video
      ref={el} src={wanted ? reel : undefined} muted playsInline preload="auto" tabIndex={-1} aria-hidden="true" disablePictureInPicture
      className={`object-cover transition-opacity duration-300 ${shown ? 'opacity-100' : 'opacity-0'} ${className}`}
    />
  );
}
