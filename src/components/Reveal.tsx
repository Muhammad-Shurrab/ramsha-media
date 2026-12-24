import { motion, useReducedMotion, type Variants } from 'motion/react';
import type { ReactNode } from 'react';

const EASE = [0.23, 1, 0.32, 1] as const;
/** The huge top margin counts everything above the screen as seen, so a jump down the page never leaves a gap behind. */
export const VIEW = { once: true, margin: '100000px 0px -10% 0px' } as const;

const VARIANTS: Record<'rise' | 'wipe' | 'turn', Variants> = {
  rise: { hidden: { opacity: 0, y: 34 }, shown: { opacity: 1, y: 0 } },
  // Opens from the reading start (right), the way the wordmark does in the loader.
  wipe: { hidden: { clipPath: 'inset(0% 0% 0% 100% round 28px)' }, shown: { clipPath: 'inset(0% 0% 0% 0% round 28px)' } },
  turn: { hidden: { opacity: 0, rotate: 5, y: 40 }, shown: { opacity: 1, rotate: 0, y: 0 } },
};
const FADE: Variants = { hidden: { opacity: 0 }, shown: { opacity: 1 } };

interface RevealProps {
  children: ReactNode;
  as?: 'div' | 'li' | 'section' | 'article';
  variant?: keyof typeof VARIANTS;
  delay?: number;
  className?: string;
}

/** Appears once when scrolled into view. */
export function Reveal({ children, as = 'div', variant = 'rise', delay = 0, className }: RevealProps) {
  const calm = useReducedMotion();
  const Tag = motion[as];
  // The hidden state of `wipe` clips itself away, so a plain wrapper is what the observer watches.
  if (variant === 'wipe' && !calm) {
    return (
      <Tag className={className} initial="hidden" whileInView="shown" viewport={VIEW}>
        <motion.div className="h-full" variants={VARIANTS.wipe} transition={{ duration: 0.95, ease: [0.77, 0, 0.175, 1], delay }}>
          {children}
        </motion.div>
      </Tag>
    );
  }
  return (
    <Tag
      className={className}
      variants={calm ? FADE : VARIANTS[variant]}
      initial="hidden"
      whileInView="shown"
      viewport={VIEW}
      transition={{ duration: calm ? 0.25 : 0.75, ease: EASE, delay: calm ? 0 : delay }}
    >
      {children}
    </Tag>
  );
}

interface WordsProps {
  text: string;
  as?: 'h1' | 'h2' | 'p';
  className?: string;
  /** Leave undefined to play on scroll; pass a boolean to control the start. */
  play?: boolean;
  id?: string;
}

/** Headline that arrives word by word. Words stay whole because Arabic letters must stay joined. */
export function Words({ text, as = 'h2', className, play, id }: WordsProps) {
  const calm = useReducedMotion();
  const Tag = motion[as];
  const words = text.split(/\s+/).filter(Boolean);
  const trigger = play === undefined ? { whileInView: 'shown', viewport: VIEW } : { animate: play ? 'shown' : 'hidden' };
  return (
    <Tag id={id} className={className} initial="hidden" {...trigger} transition={{ staggerChildren: calm ? 0 : 0.07 }}>
      {words.map((word, i) => (
        <span key={`${word}-${i}`}>
          <span className="-my-[0.42em] inline-block overflow-clip py-[0.42em] align-baseline">
            <motion.span
              className="inline-block"
              variants={calm ? FADE : { hidden: { y: '135%', rotate: 4 }, shown: { y: '0%', rotate: 0 } }}
              transition={{ duration: calm ? 0.25 : 0.9, ease: EASE }}
            >
              {word}
            </motion.span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </Tag>
  );
}
