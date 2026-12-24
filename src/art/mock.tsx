import { BookmarkSimpleIcon, ChatCircleIcon, DotsThreeIcon, HeartIcon, LockSimpleIcon, PaperPlaneTiltIcon } from '@phosphor-icons/react';
import type { CSSProperties, ReactNode } from 'react';
import { Photo, type PhotoName } from '@/components/Photo';

/**
 * Devices and app screens built around real photographs. Everything is measured in `em`,
 * so a scene keeps its proportions at any size: the scene sets one font size, the rest follows.
 */

/** A scene drawn on a grid of `w` × `h` em that always fits its box; backgrounds may run past it. */
export function Scene({ w, h, back, children, className = '' }: { w: number; h: number; back?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div aria-hidden="true" className={`scene ${className}`}>
      {back}
      <div className="scene-box" style={{ ['--w' as string]: w, ['--h' as string]: h }}>{children}</div>
    </div>
  );
}

export function Phone({ w, children, className = '', style }: { w: number; children: ReactNode; className?: string; style?: CSSProperties }) {
  const bezel = w * 0.032;
  const radius = w * 0.16;
  return (
    <div className={`phone ${className}`} style={{ width: `${w}em`, height: `${w * 2.06}em`, padding: `${bezel}em`, borderRadius: `${radius}em`, ...style }}>
      <div className="relative size-full overflow-hidden bg-white" style={{ borderRadius: `${radius - bezel}em` }}>
        {children}
        <Island w={w} />
      </div>
    </div>
  );
}

export function Island({ w }: { w: number }) {
  return <span className="absolute left-1/2 -translate-x-1/2 rounded-full bg-[#050708]" style={{ top: `${w * 0.035}em`, width: `${w * 0.29}em`, height: `${w * 0.085}em` }} />;
}

export function Browser({ url, children, className = '', style }: { url: string; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={`flex flex-col overflow-hidden rounded-[0.8em] bg-white shadow-[0_0_0_1px_rgb(11_42_51/0.08),0_2.4em_3.4em_-2em_rgb(11_42_51/0.5)] ${className}`} style={style}>
      <BrowserBar url={url} />
      <div className="relative min-h-0 flex-1 overflow-hidden">{children}</div>
    </div>
  );
}

export function BrowserBar({ url }: { url: string }) {
  return (
    <div className="flex h-[1.9em] flex-none items-center gap-[0.4em] bg-[#eef2f3] px-[0.8em]" dir="ltr">
      {['#ec6a5e', '#f4bf4f', '#61c554'].map((c) => <span key={c} className="size-[0.55em] rounded-full" style={{ background: c }} />)}
      <span className="mx-auto flex h-[1.25em] w-[46%] items-center justify-center rounded-[0.35em] bg-white text-ink-3">
        <LockSimpleIcon size="0.6em" weight="fill" /><span className="ml-[0.4em] text-[0.62em] leading-none">{url}</span>
      </span>
      <span className="w-[2.4em]" />
    </div>
  );
}

export function Avatar({ letter, color, size = 1.8 }: { letter: string; color: string; size?: number }) {
  return (
    <span className="grid flex-none place-items-center rounded-full text-white" style={{ width: `${size}em`, height: `${size}em`, background: color }}>
      <span className="font-display leading-none font-extrabold" style={{ fontSize: `${size * 0.45}em` }}>{letter}</span>
    </span>
  );
}

/** What the app draws over a vertical video: account, caption and the action column. */
export function ReelChrome({ account, letter, color, scale = 1, children }: { account: string; letter: string; color: string; scale?: number; children?: ReactNode }) {
  return (
    <div className="absolute inset-0 text-white" style={{ fontSize: `${scale}em` }}>
      <span className="absolute inset-x-0 top-0 h-[30%] bg-gradient-to-b from-black/45 to-transparent" />
      <span className="absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-black/70 to-transparent" />
      {children}
      <span className="absolute bottom-[3.4em] left-[0.75em] flex flex-col items-center gap-[0.85em] [filter:drop-shadow(0_0_0.25em_rgb(0_0_0/0.45))]">
        <HeartIcon size="1.5em" weight="fill" /><ChatCircleIcon size="1.5em" weight="bold" /><PaperPlaneTiltIcon size="1.45em" weight="bold" /><BookmarkSimpleIcon size="1.45em" weight="bold" />
      </span>
      <span className="absolute right-[0.8em] bottom-[1.3em] flex items-center gap-[0.5em]">
        <Avatar letter={letter} color={color} /><span className="font-display text-[0.86em] leading-none font-bold whitespace-nowrap">{account}</span>
      </span>
    </div>
  );
}

export function Reel({ photo, line, scale, position }: { photo: PhotoName; line: string; scale?: number; position?: string }) {
  return (
    <>
      <Photo name={photo} sizes="220px" className="absolute inset-0 size-full" style={{ objectPosition: position }} />
      <ReelChrome account="بُن الحارة" letter="ب" color="#17493d" scale={scale}>
        <span className="absolute inset-x-0 top-[17%] text-center"><span className="font-display text-[1.75em] leading-[1.3] font-extrabold [text-shadow:0_0.06em_0.4em_rgb(0_0_0/0.55)]">{line}</span></span>
      </ReelChrome>
    </>
  );
}

export function PostHeader({ account, letter, color, note }: { account: string; letter: string; color: string; note?: string }) {
  return (
    <span className="flex items-center gap-[0.55em]">
      <Avatar letter={letter} color={color} size={1.9} />
      <span className="min-w-0 leading-none">
        <span className="block font-display text-[0.86em] leading-[1.35] font-bold whitespace-nowrap text-ink">{account}</span>
        {note && <span className="block text-[0.7em] leading-[1.35] whitespace-nowrap text-ink-3">{note}</span>}
      </span>
      <DotsThreeIcon size="1.4em" weight="bold" className="mr-auto text-ink" />
    </span>
  );
}

/** A paid post as it appears in the feed. */
export function AdCard({ account, letter, color, photo, position, action, line, w = 12, className = '' }: {
  account: string; letter: string; color: string; photo: PhotoName; position?: string; action: string; line: string; w?: number; className?: string;
}) {
  return (
    <div className={`overflow-hidden rounded-[0.9em] bg-white shadow-[0_2em_3em_-1.4em_rgb(4_16_22/0.75)] ${className}`} style={{ width: `${w}em` }}>
      <div className="px-[0.75em] py-[0.6em]"><PostHeader account={account} letter={letter} color={color} note="إعلان ممول" /></div>
      <Photo name={photo} sizes="260px" className="block w-full" style={{ height: `${w * 0.78}em`, objectPosition: position }} />
      <div className="flex items-center justify-between gap-[0.6em] px-[0.75em] py-[0.7em]">
        <span className="font-display text-[0.84em] leading-[1.4] font-bold text-ink">{line}</span>
        <span className="flex-none rounded-[0.5em] bg-ink px-[0.8em] py-[0.5em] text-white"><span className="block font-display text-[0.78em] leading-none font-bold">{action}</span></span>
      </div>
    </div>
  );
}

/** One photo running across several slides, the way a seamless carousel is cut. Slides sit side by side, the first on the right. */
export function SpanSlides({ photo, titles, w, h, text, shift, gap = 0.4, className = '' }: {
  photo: PhotoName; titles: string[]; w: number; h: number; text: number; shift: number; gap?: number; className?: string;
}) {
  const total = titles.length * w + (titles.length - 1) * gap;
  return (
    <div className={`flex ${className}`} style={{ gap: `${gap}em`, width: `${total}em` }}>
      {titles.map((title, i) => (
        <div key={title} className="relative flex-none overflow-hidden rounded-[0.7em] bg-white shadow-[0_0.8em_1.3em_-0.9em_rgb(11_42_51/0.5)]" style={{ width: `${w}em`, height: `${h}em` }}>
          <div className="absolute inset-x-0 bottom-0 overflow-hidden" style={{ top: `${text}em` }}>
            <Photo name={photo} sizes="(min-width: 1024px) 720px, 480px" className="absolute h-auto" style={{ width: `${total}em`, right: `${-i * (w + gap)}em`, top: `${-shift * total}em` }} />
          </div>
          <div className="relative flex items-center px-[0.8em]" style={{ height: `${text}em` }}>
            <span className="font-display text-[1.16em] leading-[1.35] font-extrabold text-ink">{title}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
