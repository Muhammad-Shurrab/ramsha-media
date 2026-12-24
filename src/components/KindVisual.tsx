import { CursorIcon, HeartIcon, MapPinIcon } from '@phosphor-icons/react';
import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { AdCard, Browser, Phone, ReelChrome, Scene, SpanSlides } from '@/art/mock';
import type { ServiceKind } from '@/lib/types';
import { Photo, type PhotoName } from './Photo';
import { cutAt, REEL_SECONDS, type ReelHandle, ReelVideo } from './ReelVideo';

/** Finished work in each format, from businesses of different trades. Moves when its card (`group`) is hovered. */
export function KindVisual({ kind, className = '' }: { kind: ServiceKind; className?: string }) {
  const View = VIEWS[kind];
  return <div aria-hidden="true" data-kind={kind} className={`relative overflow-clip select-none ${className}`}><View /></div>;
}

const LINES = ['نطحن', 'نكبس', 'نقطّر', 'أول رشفة'];
const TRACK: PhotoName[] = ['pourC', 'beans', 'tamp', 'drip', 'cup', 'pourA', 'pourB', 'pourD'];
const WAVE = Array.from({ length: 72 }, (_, i) => 26 + Math.round(70 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.43))));

/** The reel plays once when it comes into view and again whenever its card is hovered, so it never runs on for longer than one take. */
function Video() {
  const calm = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const reel = useRef<ReelHandle>(null);
  const [line, setLine] = useState(LINES.length - 1);

  useEffect(() => {
    const el = root.current;
    const card = el?.closest('.group');
    if (!el || calm) return;
    let frame = 0;
    let start = 0;
    const step = (now: number) => {
      start ||= now;
      const share = (now - start) / 1000 / REEL_SECONDS;
      if (share >= 1) {
        reel.current?.stop();
        setLine(LINES.length - 1);
        frame = 0;
        return;
      }
      setLine(cutAt(reel.current?.sync(share, true) ?? share));
      frame = requestAnimationFrame(step);
    };
    const play = () => {
      if (frame) return;
      start = 0;
      frame = requestAnimationFrame(step);
    };
    const halt = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      reel.current?.stop();
      setLine(LINES.length - 1);
    };
    const watch = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : halt()), { threshold: 0.6 });
    watch.observe(el);
    card?.addEventListener('pointerenter', play);
    return () => {
      watch.disconnect();
      card?.removeEventListener('pointerenter', play);
      cancelAnimationFrame(frame);
    };
  }, [calm]);

  return (
    <div ref={root} className="absolute inset-0">
      <Scene w={16.5} h={29}>
        <div className="absolute top-1/2 left-1/2 w-[52em] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[1em] bg-[#0f3f45] p-[0.6em]">
          <div className="art-slide flex gap-[0.2em]">
            {TRACK.map((p) => <Photo key={p} name={p} sizes="180px" className="h-[7em] min-w-0 flex-1 rounded-[0.35em]" />)}
          </div>
          <div className="mt-[0.5em] flex h-[2.6em] items-center gap-[0.22em]" dir="ltr">
            {WAVE.map((h, i) => <span key={i} className="flex-1 rounded-full bg-[#5ad1c4]" style={{ height: `${h}%` }} />)}
          </div>
        </div>
        <Phone w={12.4} className="art-pop">
          <Photo name="cup" sizes="(min-width: 1024px) 700px, 480px" className="absolute inset-0 size-full object-[48.7%_50%]" />
          <ReelVideo ref={reel} className="absolute inset-0 size-full" />
          <ReelChrome account="بُن الحارة" letter="ب" color="#17493d">
            <span className="absolute inset-x-0 top-[15%] text-center"><span className="font-display text-[2.1em] leading-[1.3] font-extrabold [text-shadow:0_0.06em_0.4em_rgb(0_0_0/0.6)]">{LINES[line]}</span></span>
          </ReelChrome>
        </Phone>
      </Scene>
    </div>
  );
}

type Post = { photo?: PhotoName; text?: string; bg?: string; ink?: string; liked?: boolean };
const WALL: Post[][] = [
  [{ photo: 'villaB' }, { photo: 'curry', text: 'سفرة الجمعة' }, { photo: 'shirtB' }, { bg: '#9c2a52', text: 'افتتحنا فرعنا الثاني', ink: '#fff' }],
  [{ photo: 'gymB', text: 'ابدأ اليوم' }, { photo: 'pourA', liked: true }, { bg: '#f8c9d7', text: 'خصم على أول طلب', ink: '#6d1636' }, { photo: 'tools' }],
  [{ photo: 'shirtC' }, { bg: '#0b2a33', text: 'موعدك صار أسهل', ink: '#fff' }, { photo: 'mezzeB' }, { photo: 'linen', text: 'كتان الصيف' }],
];

function Posts() {
  return (
    <Scene w={24} h={24} className="scene-cover">
      <div className="flex w-[24.6em] gap-[0.5em]">
        {WALL.map((column, c) => (
          <div key={c} className={`grid flex-1 content-start gap-[0.5em] ${c === 1 ? 'art-down' : 'art-up'}`}>
            {column.map(({ photo, text, bg, ink = '#fff', liked }, i) => (
              <span key={i} className="relative block h-[7.85em] overflow-hidden rounded-[0.6em]" style={{ background: bg }}>
                {photo && <Photo name={photo} sizes="260px" className="absolute inset-0 size-full" />}
                {photo && text && <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />}
                {text && <span className="absolute inset-x-[0.7em] bottom-[0.6em]" style={{ color: ink }}><span className="block font-display text-[1.42em] leading-[1.3] font-extrabold">{text}</span></span>}
                {liked && <span className="absolute top-[0.6em] left-[0.6em] grid size-[2em] place-items-center rounded-full bg-white text-[#e0334f]"><HeartIcon size="1.15em" weight="fill" /></span>}
              </span>
            ))}
          </div>
        ))}
      </div>
    </Scene>
  );
}

function Carousel() {
  return (
    <Scene w={25} h={16.6}>
      <SpanSlides className="art-swipe" photo="collars" titles={['أي ياقة تناسبك؟', 'الأزرق للدوام', 'والأبيض لكل مكان']} w={10} h={14} text={3.6} shift={0.05} />
    </Scene>
  );
}

const SLOTS = ['10:00', '11:30', '2:00', '4:30'];
function Web() {
  return (
    <Scene w={30} h={18}>
      <div className="mt-[1.7em] self-start">
        <Browser url="lamaa.example" className="h-[44em] w-[27em]">
          <div className="art-scroll">
            <div className="flex h-[2.9em] items-center gap-[1.3em] px-[1.5em] text-ink">
              <span className="font-display text-[1.2em] leading-none font-extrabold text-[#0f5f73]">عيادة لمعة</span>
              {['العلاجات', 'الأطباء', 'الأسعار'].map((x) => <span key={x} className="text-[0.8em] leading-none">{x}</span>)}
            </div>
            <div className="relative h-[12.6em]">
              <Photo name="chair" sizes="(min-width: 1024px) 700px, 420px" className="absolute inset-0 size-full object-[50%_30%]" />
              <span className="absolute inset-0 bg-gradient-to-l from-white via-white/80 to-transparent" />
              <div className="relative px-[1.5em] pt-[1.7em] text-ink">
                <span className="block max-w-[6em] font-display text-[2.1em] leading-[1.35] font-extrabold">موعدك خلال دقيقة</span>
                <span className="relative mt-[0.9em] inline-block rounded-[0.55em] bg-[#0f5f73] px-[1.2em] py-[0.75em] text-white">
                  <span className="block font-display text-[0.92em] leading-none font-bold">احجز الآن</span>
                  <CursorIcon size="1.7em" weight="fill" className="art-cursor absolute -bottom-[0.9em] -left-[0.7em] text-ink drop-shadow-[0_0_2px_#fff]" />
                </span>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-[0.6em] px-[1.5em] pt-[1.1em]">
              {SLOTS.map((x, i) => <span key={x} className={`rounded-[0.5em] py-[0.7em] text-center ${i === 1 ? 'bg-[#0f5f73] text-white' : 'bg-[#e6f1f4] text-ink'}`}><span className="num block text-[0.9em] leading-none font-bold" dir="ltr">{x}</span></span>)}
            </div>
            <Photo name="clinic" sizes="(min-width: 1024px) 600px, 420px" className="mx-[1.5em] mt-[1.1em] block h-[14em] w-[24em] rounded-[0.7em]" />
          </div>
        </Browser>
      </div>
    </Scene>
  );
}

const PEOPLE = [[-8, -3.4], [-7.7, 5.4], [8.2, -2.2], [7.6, 5.8], [-9.1, 1.4], [9.2, 2.2]];
function Promo() {
  return (
    <Scene w={26} h={18} back={<Photo name="city" sizes="(min-width: 1024px) 760px, 480px" className="absolute inset-0 size-full" />}>
      <span className="art-pop absolute top-1/2 left-1/2 size-[22em] rounded-full border-[0.14em] border-coral [box-shadow:0_0_0_60em_rgb(3_14_20/0.62)]" style={{ translate: '-50% -50%' }} />
      {PEOPLE.map(([x, y], i) => (
        <MapPinIcon key={i} size="1.9em" weight="fill" className="art-pin absolute text-white drop-shadow-[0_0.15em_0.3em_rgb(0_0_0/0.7)]" style={{ left: `calc(50% + ${x}em)`, top: `calc(50% + ${y}em)`, translate: '-50% -100%', transitionDelay: `${i * 60}ms` }} />
      ))}
      <AdCard account="نادي نَفَس" letter="ن" color="#0d4a52" photo="gymA" action="احجز" line="أول حصة علينا" w={12.2} className="art-pop relative" />
    </Scene>
  );
}

const VIEWS = { video: Video, posts: Posts, carousel: Carousel, web: Web, promo: Promo };
