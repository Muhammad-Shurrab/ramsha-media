import { BookmarkSimpleIcon, ChatCircleIcon, CursorIcon, HeartIcon, MapPinIcon, PaperPlaneTiltIcon, PauseIcon, PlayIcon, ShoppingBagIcon } from '@phosphor-icons/react';
import { AnimatePresence, motion, useAnimationFrame, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { BrowserBar, Island, PostHeader, ReelChrome } from '@/art/mock';
import { useEntered } from '@/lib/intro';
import { KIND_LABEL, KINDS } from '@/lib/kinds';
import type { ServiceKind } from '@/lib/types';
import { KIND_ICON } from './icons';
import { Photo } from './Photo';
import { cutAt, REEL_SECONDS, type ReelHandle, ReelVideo } from './ReelVideo';

/** Each format holds the stage for exactly one play of the reel, so the timeline and the video share a clock. */
const SCENE_SECONDS = REEL_SECONDS;
const COUNT = KINDS.length;
const MORPH = { type: 'spring', duration: 0.95, bounce: 0.12 } as const;
const BRAND = { account: 'بُن الحارة', letter: 'ب', color: '#17493d' } as const;

interface Box { x: number; y: number; w: number; h: number; r: number }
interface SceneBoxes { frame: Box; photo: Box }

/**
 * Sizes in stage units (1 = the shorter usable side), measured from the centre of the stage.
 * The frame is the format; the photo is the same shot of the same glass, re-cropped for it.
 */
function scenes(wide: number): Record<ServiceKind, SceneBoxes> {
  const web = Math.min(1.3, wide * 0.97);
  // The open slide sits at the reading edge, so the next ones wait on the left, clear of the headline.
  const slide = Math.max(0, Math.min(0.42, wide / 2 - 0.32));
  const box = (x: number, y: number, w: number, h: number, r: number): Box => ({ x, y, w, h, r });
  return {
    video: { frame: box(0, 0, 0.445, 0.925, 0.062), photo: box(0, 0, 0.445, 0.925, 0.062) },
    posts: { frame: box(0, 0, 0.68, 0.93, 0.04), photo: box(0, 0, 0.68, 0.72, 0) },
    carousel: { frame: box(slide, 0, 0.6, 0.76, 0.035), photo: box(0, 0.13, 0.6, 0.5, 0) },
    web: { frame: box(0, 0, web, 0.8, 0.03), photo: box(-web * 0.245, 0.01, web * 0.45, 0.47, 0.025) },
    promo: { frame: box(0, 0, 0.88, 0.88, 0.045), photo: box(0, -0.02, 0.44, 0.34, 0) },
  };
}

/** The caption changes on every cut, like the subtitles of an edited reel. */
const LINES = [['نطحن'], ['نكبس'], ['نقطّر'], ['أول رشفة', 'تعدّل المزاج']];
function VideoScene({ line }: { line: number }) {
  return (
    <ReelChrome {...BRAND} scale={0.92}>
      <div className="absolute inset-x-0 top-[15%] text-center">
        <motion.p
          key={line} className="font-display text-[2.35em] leading-[1.3] font-extrabold [text-shadow:0_0.05em_0.35em_rgb(0_0_0/0.6)]"
          initial={{ opacity: 0, scale: 1.18 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
        >
          {LINES[line].map((l) => <span key={l} className="block">{l}</span>)}
        </motion.p>
      </div>
    </ReelChrome>
  );
}

function PostScene() {
  return (
    <div className="relative h-full">
      <div className="flex h-[3.15em] items-center px-[1em]"><div className="w-full"><PostHeader {...BRAND} note="بيت لحم" /></div></div>
      <div className="absolute inset-x-0 bottom-[3.15em] h-[45%] bg-gradient-to-t from-black/75 to-transparent" />
      <motion.p
        className="absolute right-[0.55em] bottom-[1.4em] font-display text-[2.9em] leading-[1.25] font-black text-white"
        initial={{ opacity: 0, y: '0.35em' }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
      >
        صباحك أحلى
      </motion.p>
      <div className="absolute inset-x-0 bottom-0 flex h-[3.15em] items-center gap-[0.95em] px-[1em] text-ink">
        <motion.span className="grid" initial={{ scale: 1 }} animate={{ scale: [1, 0.8, 1.3, 1], color: ['#0b2a33', '#0b2a33', '#e0334f', '#e0334f'] }} transition={{ delay: 1.3, duration: 0.5, times: [0, 0.25, 0.6, 1] }}><HeartIcon size="1.7em" weight="fill" /></motion.span>
        <ChatCircleIcon size="1.7em" /><PaperPlaneTiltIcon size="1.6em" /><BookmarkSimpleIcon size="1.6em" className="mr-auto" />
      </div>
    </div>
  );
}

function CarouselScene() {
  return (
    <div className="relative h-full px-[1.2em] pt-[0.95em]">
      <p className="font-display text-[1.7em] leading-[1.35] font-extrabold text-[#4a2f12]">3 أخطاء تفسد قهوتك</p>
      <p className="mt-[0.2em] font-display text-[0.95em] leading-[1.4] font-semibold text-[#7a4e00]">اسحب لتعرفها</p>
      <div className="absolute bottom-[1em] left-1/2 flex -translate-x-1/2 gap-[0.4em]">
        {[0, 1, 2, 3].map((i) => <span key={i} className={`size-[0.5em] rounded-full ${i === 0 ? 'bg-white' : 'bg-white/50'}`} />)}
      </div>
    </div>
  );
}

function WebScene() {
  return (
    <div className="flex h-full flex-col">
      <BrowserBar url="bunalhara.example" />
      <div className="flex h-[2.9em] flex-none items-center gap-[1.4em] px-[1.5em] text-ink">
        <span className="font-display text-[1.1em] leading-none font-extrabold text-[#17493d]">بُن الحارة</span>
        {['القائمة', 'الفرع', 'الطلبات'].map((x) => <span key={x} className="text-[0.82em] leading-none">{x}</span>)}
        <ShoppingBagIcon size="1.3em" className="mr-auto" />
      </div>
      <div className="relative h-[15em] flex-none px-[1.5em]">
        <p className="mt-[1.35em] max-w-[7.2em] font-display text-[2em] leading-[1.35] font-extrabold">قهوتك على باب بيتك</p>
        <motion.span
          className="mt-[1.1em] inline-block rounded-[0.6em] px-[1.4em] py-[0.55em] font-display font-bold text-white"
          initial={{ backgroundColor: '#17493d' }} animate={{ scale: [1, 1, 0.94, 1], backgroundColor: ['#17493d', '#17493d', '#0b2a33', '#0b2a33'] }}
          transition={{ duration: 0.5, times: [0, 0.2, 0.5, 1], delay: 1.65 }}
        >
          اطلب الآن
        </motion.span>
        <motion.span className="absolute right-[5.6em] top-[11.6em]" initial={{ x: '-8em', y: '4em', opacity: 0 }} animate={{ x: 0, y: 0, opacity: 1 }} transition={{ delay: 0.8, duration: 0.8, ease: [0.77, 0, 0.175, 1] }}>
          <CursorIcon size="1.8em" weight="fill" className="text-ink drop-shadow-[0_0_2px_#fff]" />
        </motion.span>
      </div>
      <div className="mt-[0.5em] grid flex-none grid-cols-3 gap-[0.8em] px-[1.5em]">
        {(['beans', 'tamp', 'drip'] as const).map((p) => <Photo key={p} name={p} sizes="180px" className="h-[7em] w-full rounded-[0.6em]" />)}
      </div>
    </div>
  );
}

const AUDIENCE = [['ضمن 5 كم من المقهى', 'right-[1em] top-[1.1em]'], ['يهتمون بالقهوة', 'left-[1em] bottom-[1.3em]']] as const;
function PromoScene() {
  return (
    <div className="relative h-full">
      <div className="absolute inset-x-[6.6em] top-[5.05em] px-[0.9em]"><PostHeader {...BRAND} note="إعلان ممول" /></div>
      <div className="absolute inset-x-[6.6em] bottom-[4.7em] flex h-[3.6em] items-center justify-between px-[0.9em]">
        <span className="font-display text-[0.9em] leading-[1.4] font-bold text-ink">نوصلها إليك</span>
        <span className="flex-none rounded-[0.5em] bg-[#17493d] px-[0.85em] py-[0.6em] text-white"><span className="block font-display text-[0.8em] leading-none font-bold">اطلب</span></span>
      </div>
      {AUDIENCE.map(([text, at], i) => (
        <motion.span
          key={text} className={`absolute flex items-center gap-[0.4em] rounded-full bg-white px-[0.9em] py-[0.5em] text-ink ${at}`}
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6 + i * 0.25, duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
        >
          <MapPinIcon size="1.1em" weight="fill" className="text-[#c23f23]" /><span className="font-display text-[0.84em] leading-none font-bold">{text}</span>
        </motion.span>
      ))}
    </div>
  );
}

/** What sits behind the photo in each format. */
function PromoGround() {
  return (
    <>
      <Photo name="city" sizes="(min-width: 1024px) 560px, 320px" className="absolute inset-0 size-full" />
      {[0, 1].map((i) => <span key={i} className="absolute inset-[5%] rounded-full border-[0.16em] border-coral" style={{ animation: `ring-out 2.8s ${i * 1.4}s var(--ease-out) infinite backwards` }} />)}
      <span className="absolute inset-[5%] rounded-full border-[0.12em] border-coral [box-shadow:0_0_0_20em_rgb(3_14_20/0.62)]" />
      <span className="absolute inset-x-[6.6em] top-[4.55em] bottom-[4.7em] rounded-[0.9em] bg-white shadow-[0_2em_3em_-1em_rgb(2_10_14/0.8)]" />
    </>
  );
}

const SCENE_VIEW: Record<ServiceKind, (p: { line: number }) => ReactNode> = { video: VideoScene, posts: PostScene, carousel: CarouselScene, web: WebScene, promo: PromoScene };
const GROUND: Partial<Record<ServiceKind, () => ReactNode>> = { promo: PromoGround };
const FRAME_BG: Record<ServiceKind, string> = { video: '#0b0e10', posts: '#ffffff', carousel: '#f6e6cf', web: '#ffffff', promo: '#0f2126' };

/** The slides after the open one, waiting to be swiped to. */
const NEXT_SLIDES = [{ after: 1, photo: 'beans', text: 'بُن قديم' }, { after: 2, photo: 'tamp', text: 'كبسة ضعيفة' }] as const;

/** Moves and resizes a box from its centre. */
const place = (b: Box, u: number) => ({ width: b.w * u, height: b.h * u, x: (b.x - b.w / 2) * u, y: (b.y - b.h / 2) * u, borderRadius: b.r * u });

/**
 * One shoot turning into each of the five things the agency makes: a real edited reel,
 * then the same glass as a post, a carousel, a website and an ad.
 * The timeline below drives it: it plays by itself, can be paused, scrubbed or clicked.
 */
export function HeroStage() {
  const calm = useReducedMotion();
  const entered = useEntered();
  const box = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const reel = useRef<ReelHandle>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [turn, setTurn] = useState(0);
  const [line, setLine] = useState(LINES.length - 1);
  const [paused, setPaused] = useState(false);
  const visible = useRef(true);
  const dragging = useRef(false);
  const progress = useMotionValue(0);
  const playhead = useTransform(progress, (p) => `${-((p % COUNT) / COUNT) * 100}%`);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    const watch = new IntersectionObserver(([entry]) => { visible.current = entry.isIntersecting; });
    measure.observe(el);
    watch.observe(el);
    return () => { measure.disconnect(); watch.disconnect(); };
  }, []);

  const kind = KINDS[turn % COUNT];
  const running = entered && !calm && !paused;

  useAnimationFrame((_, delta) => {
    const playing = running && visible.current && !dragging.current;
    // A long gap means the tab was in the background; resume instead of jumping ahead.
    if (playing) progress.set(progress.get() + Math.min(delta, 60) / 1000 / SCENE_SECONDS);
    const now = progress.get();
    if (Math.floor(now) !== turn) setTurn(Math.floor(now));
    if (calm || !entered) return;
    if (KINDS[Math.floor(now) % COUNT] !== 'video') return reel.current?.stop();
    const share = now % 1;
    const cut = cutAt(reel.current?.sync(share, playing) ?? share);
    if (cut !== line) setLine(cut);
  });

  const go = (value: number) => {
    // Always move forward, so the formats never play backwards.
    const loop = Math.floor(progress.get() / COUNT) * COUNT;
    const next = loop + value;
    progress.set(next);
    setTurn(Math.floor(next));
  };

  const scrub = (e: PointerEvent) => {
    const rect = track.current?.getBoundingClientRect();
    if (!rect) return;
    const ratio = (rect.right - e.clientX) / rect.width;
    go(Math.min(COUNT - 0.001, Math.max(0, ratio * COUNT)));
  };

  const u = Math.min(size.h, size.w * 0.98);
  const all = scenes(u ? size.w / u : 1);
  const { frame, photo } = all[kind];
  const View = SCENE_VIEW[kind];
  const Ground = GROUND[kind];
  const morph = calm ? { duration: 0 } : MORPH;
  const fade = { duration: calm ? 0 : 0.35 };

  return (
    <motion.div
      className="flex min-h-0 flex-1 flex-col"
      initial={{ opacity: 0 }} animate={entered ? { opacity: 1 } : undefined} transition={{ duration: 0.6, delay: 0.25 }}
    >
      <p className="sr-only">عرض متحرك: نفس لقطة القهوة تظهر في ريلز ممنتج، ثم بوست، ثم كاروسيل، ثم موقع، ثم إعلان ممول.</p>
      <div ref={box} aria-hidden="true" className="relative min-h-[23rem] flex-1 select-none sm:min-h-[27rem]" style={{ fontSize: u / 30 || 1 }}>
        {u > 0 && (
          <motion.div className="absolute top-1/2 left-1/2" initial={{ scale: 0.94 }} animate={entered ? { scale: 1 } : undefined} transition={{ type: 'spring', duration: 1.1, bounce: 0.15, delay: 0.25 }}>
            {/* Neighbouring slides, hidden behind the frame until the carousel plays. */}
            {NEXT_SLIDES.map(({ after, photo: name, text }) => {
              const slide = all.carousel.frame;
              return (
                <motion.div
                  key={after} className="absolute overflow-hidden rounded-[1em]" style={{ width: slide.w * u, height: slide.h * u, left: (-slide.w * u) / 2, top: (-slide.h * u) / 2 }}
                  initial={false} animate={{ x: kind === 'carousel' ? (slide.x - after * slide.w * 1.02) * u : 0, scale: kind === 'carousel' ? 0.94 : 0.7, opacity: kind === 'carousel' ? 1 : 0 }} transition={morph}
                >
                  <Photo name={name} sizes="340px" className="size-full" />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <span className="absolute inset-x-[1em] bottom-[1.2em] text-white"><span className="font-display text-[1.7em] leading-[1.3] font-extrabold">{text}</span></span>
                </motion.div>
              );
            })}

            {/* Handset body, only there while the reel plays. */}
            <motion.div
              className="phone absolute" style={{ width: all.video.frame.w * u + u * 0.03, height: all.video.frame.h * u + u * 0.03, left: (-all.video.frame.w * u) / 2 - u * 0.015, top: (-all.video.frame.h * u) / 2 - u * 0.015, borderRadius: u * 0.077 }}
              initial={false} animate={{ opacity: kind === 'video' ? 1 : 0, scale: kind === 'video' ? 1 : 0.96 }} transition={{ duration: calm ? 0 : kind === 'video' ? 0.4 : 0.15, delay: kind === 'video' && !calm ? 0.3 : 0 }}
            />

            <motion.div className="absolute top-0 left-0 overflow-hidden shadow-[0_0_0_1px_rgb(11_42_51/0.06),0_2.4em_4em_-2.4em_rgb(11_42_51/0.5)]" initial={false} animate={{ ...place(frame, u), backgroundColor: FRAME_BG[kind] }} transition={morph}>
              {/* Everything inside is measured from the frame's own centre. */}
              <div className="absolute top-1/2 left-1/2">
                <AnimatePresence initial={false}>
                  {Ground && (
                    <motion.div key={kind} className="absolute top-0 left-0" style={{ width: frame.w * u, height: frame.h * u, x: '-50%', y: '-50%' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade}><Ground /></motion.div>
                  )}
                </AnimatePresence>
                <motion.div className="absolute top-0 left-0 overflow-hidden" initial={false} animate={place(photo, u)} transition={morph}>
                  <div className={running ? 'drift size-full' : 'size-full'}><Photo name="cup" sizes="(min-width: 1024px) 900px, 640px" eager className="size-full object-[48.7%_50%]" /></div>
                  <ReelVideo ref={reel} className="absolute inset-0 size-full" />
                </motion.div>
                <AnimatePresence initial={false}>
                  <motion.div
                    key={turn} className="absolute top-0 left-0" style={{ width: frame.w * u, height: frame.h * u, x: '-50%', y: '-50%' }}
                    initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { ...fade, delay: calm ? 0 : 0.18 } }} exit={{ opacity: 0, transition: { duration: calm ? 0 : 0.15 } }}
                  >
                    <View line={line} />
                    {kind === 'video' && <Island w={frame.w * 30} />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>

      <div className="mt-6 flex items-end gap-3">
        <div className="relative min-w-0 flex-1" ref={track}>
          <div
            aria-hidden="true"
            className="ruler h-6 cursor-ew-resize touch-pan-y"
            onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); scrub(e); }}
            onPointerMove={(e) => dragging.current && scrub(e)}
            onPointerUp={() => { dragging.current = false; }}
            onPointerCancel={() => { dragging.current = false; }}
          />
          <div className="flex gap-1" role="group" aria-label="شاهد كل خدمة">
            {KINDS.map((k, i) => {
              const Icon = KIND_ICON[k];
              const on = k === kind;
              return (
                <button
                  key={k} type="button" data-kind={k} aria-pressed={on} onClick={() => go(i)}
                  className={`flex h-14 min-w-0 flex-1 flex-col items-center justify-center rounded-lg border-t-[3px] border-(--k) px-0.5 font-display text-[0.72rem] leading-snug font-semibold max-[22rem]:px-0 max-[22rem]:text-[0.62rem] transition-[background-color,color,transform] duration-200 active:scale-[0.97] sm:flex-row sm:gap-2 sm:text-[0.95rem] lg:max-xl:flex-col lg:max-xl:gap-0 lg:max-xl:text-[0.8rem] ${on ? 'bg-(--k-soft) text-(--k-deep)' : 'bg-white/80 text-ink-2 hover:bg-(--k-soft)'}`}
                >
                  <Icon size={20} weight={on ? 'fill' : 'regular'} aria-hidden="true" className="flex-none" />
                  <span className="max-w-full truncate">{KIND_LABEL[k]}</span>
                </button>
              );
            })}
          </div>
          <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ x: playhead }}>
            <span className="absolute inset-y-0 -right-px w-[2px] bg-coral" />
            <span className="absolute top-0 -right-[7px] h-3.5 w-[14px] rounded-t-[4px] bg-coral [clip-path:polygon(0_0,100%_0,100%_55%,50%_100%,0_55%)]" />
          </motion.div>
        </div>
        {!calm && (
          <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'شغّل العرض' : 'أوقف العرض'} className="btn btn-quiet size-14 min-h-0 flex-none rounded-lg p-0">
            {paused ? <PlayIcon size={20} weight="fill" aria-hidden="true" /> : <PauseIcon size={20} weight="fill" aria-hidden="true" />}
          </button>
        )}
      </div>
    </motion.div>
  );
}
