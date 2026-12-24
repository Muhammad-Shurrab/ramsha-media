import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { ProjectCard } from '@/components/ProjectCard';
import { Closing, PageIntro } from '@/components/sections';
import { useSite } from '@/data/SiteProvider';
import { useEntered } from '@/lib/intro';
import { KIND_LABEL, KINDS } from '@/lib/kinds';
import { usePageMeta } from '@/lib/meta';
import type { ServiceKind } from '@/lib/types';

export default function Work() {
  usePageMeta('أعمالنا', 'مشاريع في المونتاج والتصميم والمواقع والترويج، ومع كل مشروع أرقامه قبل العمل وبعده.');
  const { projects } = useSite();
  const entered = useEntered();
  const [filter, setFilter] = useState<ServiceKind | 'all'>('all');
  const kinds = KINDS.filter((k) => projects.some((p) => p.kinds.includes(k)));
  const shown = filter === 'all' ? projects : projects.filter((p) => p.kinds.includes(filter));
  return (
    <>
      <PageIntro title="المشروع، وما تغيّر بعده" text="افتح أي مشروع لترى المشكلة التي جاء بها العميل، وما نفذناه، والأرقام قبل العمل وبعده.">
        {kinds.length > 1 && (
          <div className="mt-8 flex flex-wrap gap-2.5" role="group" aria-label="صفِّ الأعمال حسب الخدمة">
            {(['all', ...kinds] as const).map((k) => (
              <button key={k} type="button" className="chip" aria-pressed={filter === k} onClick={() => setFilter(k)}>{k === 'all' ? 'الكل' : KIND_LABEL[k]}</button>
            ))}
          </div>
        )}
      </PageIntro>
      <div className="wrap pb-[clamp(4.5rem,9vw,8rem)]">
        {projects.length === 0 && <p className="rounded-2xl bg-white/75 p-8 text-ink-2 ring-1 ring-line">نجهّز أول دفعة من الأعمال للعرض. راسلنا لنرسل لك أمثلة قريبة من مجالك.</p>}
        <h2 className="sr-only">قائمة الأعمال</h2>
        <motion.ul layout className="grid gap-x-6 gap-y-14 md:grid-cols-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((p, i) => (
              <motion.li
                key={p.id} layout="position" initial={{ opacity: 0, y: 26 }} animate={entered ? { opacity: 1, y: 0 } : undefined} exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1], delay: Math.min(i, 4) * 0.05 }}
              >
                <ProjectCard project={p} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>
      <Closing title="خلّي مشروعك القادم هنا" />
    </>
  );
}
