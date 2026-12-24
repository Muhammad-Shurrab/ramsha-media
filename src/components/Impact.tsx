import { motion, useReducedMotion } from 'motion/react';
import type { Metric } from '@/lib/types';
import { VIEW } from './Reveal';

const fmt = (n: number) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(n);

export function changeText({ before, after }: Metric): string {
  if (before <= 0) return `+${fmt(after)}`;
  const ratio = after / before;
  if (ratio >= 2) return `×${fmt(ratio)}`;
  return `${ratio >= 1 ? '+' : '−'}${fmt(Math.abs(ratio - 1) * 100)}%`;
}

/** Before and after for one measure, drawn on one shared scale. */
export function Impact({ metric, large = false }: { metric: Metric; large?: boolean }) {
  const calm = useReducedMotion();
  const top = Math.max(metric.before, metric.after, 1);
  const rows = [
    { name: 'قبل', value: metric.before, color: 'bg-[#a5bbc1]' },
    { name: 'بعد', value: metric.after, color: 'bg-(--k,var(--color-coral))' },
  ];
  return (
    <motion.figure initial={calm ? false : 'hidden'} whileInView="shown" viewport={VIEW}>
      <figcaption className="flex items-baseline justify-between gap-4">
        <span className={large ? 'text-lg font-semibold' : 'font-semibold'}>{metric.label}</span>
        <span className={`num font-extrabold ${large ? 'text-4xl' : 'text-2xl'}`} dir="ltr">{changeText(metric)}</span>
      </figcaption>
      <dl className="mt-2 grid gap-1.5">
        {rows.map((row, i) => (
          <div key={row.name} className="grid grid-cols-[2.4rem_1fr_auto] items-center gap-3">
            <dt className="text-[0.95rem] text-ink-2">{row.name}</dt>
            <div aria-hidden="true" className={`overflow-clip rounded-[4px] ${large ? 'h-4' : 'h-2.5'}`}>
              <motion.div
                className={`h-full origin-right rounded-[4px] ${row.color}`} style={{ width: `${Math.max(1.5, (row.value / top) * 100)}%` }}
                variants={{ hidden: { scaleX: 0 }, shown: { scaleX: 1 } }}
                transition={{ duration: 0.95, delay: 0.15 + i * 0.3, ease: [0.23, 1, 0.32, 1] }}
              />
            </div>
            <dd className="num min-w-16 text-end font-semibold">{fmt(row.value)}{metric.unit && <span className="ms-1 text-[0.85rem] font-medium text-ink-2">{metric.unit}</span>}</dd>
          </div>
        ))}
      </dl>
    </motion.figure>
  );
}
