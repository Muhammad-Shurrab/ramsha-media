import { safeUrl } from './validation';

export type VideoSource = { type: 'embed' | 'file' | 'link'; src: string; tall: boolean };

/** Works out how a pasted video link can be shown. Unknown sites stay plain links. */
export function videoSource(value: string): VideoSource | null {
  const href = safeUrl(value);
  if (!href) return null;
  const url = new URL(href);
  const host = url.hostname.replace(/^(www|m)\./, '');
  if (host === 'youtu.be' || host === 'youtube.com') {
    const short = url.pathname.match(/^\/shorts\/([\w-]+)/)?.[1];
    const id = host === 'youtu.be' ? url.pathname.slice(1) : (url.searchParams.get('v') ?? short ?? url.pathname.match(/^\/embed\/([\w-]+)/)?.[1]);
    if (id && /^[\w-]{6,20}$/.test(id)) return { type: 'embed', src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`, tall: Boolean(short) };
  }
  const vimeo = host === 'vimeo.com' ? url.pathname.match(/^\/(\d+)/)?.[1] : undefined;
  if (vimeo) return { type: 'embed', src: `https://player.vimeo.com/video/${vimeo}?autoplay=1`, tall: false };
  if (/\.(mp4|webm)$/i.test(url.pathname)) return { type: 'file', src: href, tall: false };
  return { type: 'link', src: href, tall: false };
}
