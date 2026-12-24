import type { CSSProperties } from 'react';
import sizesOf from '@/assets/photos/sizes.json';

const files = import.meta.glob<string>('../assets/photos/*.webp', { eager: true, query: '?url', import: 'default' });

export type PhotoName = keyof typeof sizesOf;

/** Every width we ship of a photo, smallest first. File names are `<name>-<width>.webp`. */
const SETS = new Map<string, { width: number; url: string }[]>();
for (const [path, url] of Object.entries(files)) {
  const [, name, width] = /([^/]+)-(\d+)\.webp$/.exec(path) ?? [];
  if (!name) continue;
  SETS.set(name, [...(SETS.get(name) ?? []), { width: Number(width), url }].sort((a, b) => a.width - b.width));
}

/** A real photograph at the right size for its slot. `sizes` is the CSS width it is shown at. */
export function Photo({ name, sizes, alt = '', className = '', style, eager = false }: {
  name: PhotoName; sizes: string; alt?: string; className?: string; style?: CSSProperties; eager?: boolean;
}) {
  const { w, h, c } = sizesOf[name];
  const set = SETS.get(name) ?? [];
  return (
    <img
      src={set.at(-1)?.url} srcSet={set.map((s) => `${s.url} ${s.width}w`).join(', ')} sizes={sizes} width={w} height={h} alt={alt}
      loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" draggable={false}
      className={`max-w-none object-cover ${className}`} style={{ backgroundColor: c, ...style }}
    />
  );
}
