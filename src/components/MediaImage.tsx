import { useEffect, useState } from 'react';
import { ProjectArt } from '@/art/ProjectArt';
import { getPublicBackend } from '@/data/backend';
import type { Project } from '@/lib/types';
import { safeUrl } from '@/lib/validation';

const loaded = new Map<string, string>();

/** Turns a stored reference (`media:<id>` or a URL) into something an <img> can show. */
export function useMedia(ref: string): string {
  const id = ref.startsWith('media:') ? ref.slice(6) : '';
  const [src, setSrc] = useState(() => (id ? (loaded.get(id) ?? '') : safeUrl(ref)));
  useEffect(() => {
    if (!id) return setSrc(safeUrl(ref));
    const known = loaded.get(id);
    if (known) return setSrc(known);
    let live = true;
    setSrc('');
    getPublicBackend().then((b) => b.getMedia(id)).then((url) => {
      if (url.startsWith('data:image/')) loaded.set(id, url);
      if (live) setSrc(loaded.get(id) ?? '');
    }).catch(() => {});
    return () => { live = false; };
  }, [id, ref]);
  return src;
}

export function MediaImage({ src: ref, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const src = useMedia(ref);
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (!src || failed) return <div className={`size-full bg-mist ${className}`} role="img" aria-label={alt} />;
  return <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} className={`size-full object-cover ${className}`} />;
}

export function ProjectCover({ project }: { project: Project }) {
  return project.cover ? <MediaImage src={project.cover} alt={`غلاف مشروع ${project.title}`} className="cover-photo" /> : <ProjectArt art={project.art} />;
}
