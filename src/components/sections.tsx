import { PlusIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { useSite } from '@/data/SiteProvider';
import { useEntered } from '@/lib/intro';
import { ActionLink, WhatsappButton } from './ActionLink';
import { LogoMark } from './Logo';
import { Reveal, Words } from './Reveal';

export function PageIntro({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  const entered = useEntered();
  return (
    <section className="wrap pt-12 pb-10 sm:pt-20 sm:pb-14">
      <Words as="h1" text={title} play={entered} className="h-display max-w-[18ch] !text-[clamp(2.3rem,1.4rem+3.8vw,4.2rem)]" />
      {text && <Reveal delay={0.15}><p className="mt-5 max-w-[62ch] text-lg text-ink-2">{text}</p></Reveal>}
      {children}
    </section>
  );
}

export function Faq() {
  const { settings } = useSite();
  if (!settings.faq.length) return null;
  return (
    <section className="section" aria-labelledby="faq-title">
      <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.7fr]">
        <Words id="faq-title" text="أسئلة تصلنا قبل الطلب" className="h-section" />
        <div className="border-t border-line">
          {settings.faq.map((item) => (
            <details key={item.q} name="faq" className="faq group/faq border-b border-line">
              <summary className="flex min-h-16 list-none items-center justify-between gap-4 py-4 font-display text-lg font-semibold">
                {item.q}
                <PlusIcon size={20} weight="bold" aria-hidden="true" className="flex-none transition-transform duration-300 ease-out group-open/faq:rotate-[135deg]" />
              </summary>
              <p className="max-w-[62ch] pb-6 text-ink-2">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Closing({ title = 'عندك فكرة؟ خلّينا نلفت الناس إلها', wanted }: { title?: string; wanted?: string }) {
  return (
    <section className="wrap pb-[clamp(4.5rem,9vw,8rem)]">
      <Reveal variant="wipe">
        <div className="relative grid overflow-clip rounded-[1.75rem] bg-gradient-to-bl from-[#ffe1d6] via-[#fff0dc] to-[#d6f0ec] px-6 py-14 sm:px-14 sm:py-20">
          <LogoMark className="pointer-events-none absolute -bottom-[18%] -left-6 hidden size-[24rem] text-white/80 [--mark-dot:#ffb9a6] [--mark-lid:#a5ded6] md:block" />
          <h2 className="h-section relative max-w-[15ch]">{title}</h2>
          <div className="relative mt-8 flex flex-wrap gap-3">
            <ActionLink to="/order">اطلب خدمتك</ActionLink>
            <WhatsappButton wanted={wanted}>أجب على الواتساب</WhatsappButton>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
