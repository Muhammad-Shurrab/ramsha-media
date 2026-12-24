import { Photo } from '@/components/Photo';
import { Process } from '@/components/Process';
import { Reveal, Words } from '@/components/Reveal';
import { Closing, PageIntro } from '@/components/sections';
import { useSite } from '@/data/SiteProvider';
import { usePageMeta } from '@/lib/meta';

export default function About() {
  usePageMeta('من نحن', 'رمشة ميديا وكالة محتوى رقمي، اسمها من رمشة العين.');
  const { settings } = useSite();
  return (
    <>
      <PageIntro title={settings.aboutTitle} />
      <div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-[1.15fr_1fr]">
        <Reveal variant="wipe">
          <div className="group aspect-[4/5] max-h-[38rem] w-full overflow-hidden rounded-[1.75rem]"><Photo name="camA" sizes="(min-width: 1024px) 620px, 100vw" eager alt="كاميرا سينمائية بعدسة طويلة على حامل ثلاثي" className="cover-photo size-full" /></div>
        </Reveal>
        <div className="grid content-center gap-5 text-lg text-ink-2">
          {settings.aboutText.split(/\n{2,}/).map((p, i) => <Reveal key={p.slice(0, 24)} delay={i * 0.08}><p>{p}</p></Reveal>)}
        </div>
      </div>

      {settings.stats.length > 0 && (
        <dl className="wrap mt-16 grid grid-cols-2 gap-8 lg:grid-cols-4">
          {settings.stats.map((s, i) => <Reveal key={s.label} delay={i * 0.06} className="flex flex-col-reverse justify-end"><dt className="text-ink-2">{s.label}</dt><dd className="num text-5xl leading-tight font-extrabold">{s.value}</dd></Reveal>)}
        </dl>
      )}

      {settings.promises.length > 0 && (
        <section className="section pb-0" aria-labelledby="promises-title">
          <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.7fr]">
            <Words id="promises-title" text="كيف نشتغل معك" className="h-section" />
            <ul className="border-t border-line">
              {settings.promises.map((p, i) => (
                <Reveal as="li" key={p.title} delay={i * 0.06} className="grid gap-x-8 gap-y-1 border-b border-line py-7 sm:grid-cols-[1fr_1.4fr]">
                  <h3 className="h-card">{p.title}</h3>
                  <p className="text-ink-2">{p.text}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}
      <Process />
      <Closing />
    </>
  );
}
