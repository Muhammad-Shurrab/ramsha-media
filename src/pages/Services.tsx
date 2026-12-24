import { CheckIcon } from '@phosphor-icons/react';
import { ActionLink, WhatsappButton } from '@/components/ActionLink';
import { KindVisual } from '@/components/KindVisual';
import { Process } from '@/components/Process';
import { Reveal, Words } from '@/components/Reveal';
import { Closing, PageIntro } from '@/components/sections';
import { useSite } from '@/data/SiteProvider';
import { usePageMeta } from '@/lib/meta';
import { formatPrice } from '@/lib/pricing';

export default function Services() {
  usePageMeta('الخدمات', 'مونتاج فيديو وريلز، بوستات، كاروسيل، مواقع إلكترونية وترويج، مع سعر كل خدمة وما تشمله.');
  const { services, settings } = useSite();
  return (
    <>
      <PageIntro title="اختر الخدمة التي تنقصك" text="كل خدمة تُطلب وحدها وبسعرها. إذا احتجت أكثر من واحدة، اجمعها في طلب واحد أو اختر باقة." />
      <div className="wrap grid gap-[clamp(4.5rem,9vw,8rem)] pb-[clamp(3rem,6vw,5rem)]">
        {services.length === 0 && <p className="rounded-2xl bg-white/75 p-8 text-ink-2 ring-1 ring-line">نحدّث قائمة الخدمات الآن. راسلنا وأخبرنا بما تحتاجه.</p>}
        {services.map((s, i) => (
          <section key={s.id} id={s.id} data-kind={s.kind} aria-labelledby={`${s.id}-title`} className="group grid items-center gap-x-14 gap-y-8 lg:grid-cols-2">
            <Reveal variant="wipe" className={i % 2 ? 'lg:order-2' : ''}>
              <KindVisual kind={s.kind} className="h-[22rem] rounded-[1.75rem] bg-(--k-soft) sm:h-[28rem]" />
            </Reveal>
            <div>
              <Words id={`${s.id}-title`} text={s.name} className="h-section" />
              <Reveal delay={0.08}>
                <p className="mt-4 max-w-[56ch] text-lg text-ink-2">{s.description}</p>
                {s.includes.length > 0 && (
                  <ul className="mt-6 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                    {s.includes.map((x) => <li key={x} className="flex gap-2.5"><CheckIcon size={18} weight="bold" aria-hidden="true" className="mt-1.5 flex-none text-(--k-deep)" />{x}</li>)}
                  </ul>
                )}
                {settings.showPrices && s.price > 0 && (
                  <p className="mt-7 flex flex-wrap items-baseline gap-x-2.5">
                    {s.priceFrom && <span className="text-ink-2">يبدأ من</span>}
                    <span className="num text-4xl font-extrabold" dir="ltr">{formatPrice(s.price, settings)}</span>
                    <span className="text-ink-2">{s.unit}</span>
                  </p>
                )}
                {s.delivery && <p className="mt-1 text-ink-2">مدة التسليم: {s.delivery}</p>}
                <div className="mt-6 flex flex-wrap gap-3">
                  <ActionLink to={`/order?service=${s.id}`}>اطلب هذه الخدمة</ActionLink>
                  <WhatsappButton wanted={s.name} questions={s.questions}>أجب على الواتساب</WhatsappButton>
                </div>
              </Reveal>
            </div>
          </section>
        ))}
      </div>
      <Process />
      <Closing title="تحتاج أكثر من خدمة؟ اجمعها في طلب واحد" />
    </>
  );
}
