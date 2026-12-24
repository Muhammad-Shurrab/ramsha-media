import { Link } from 'react-router';
import { ActionLink } from '@/components/ActionLink';
import { HeroStage } from '@/components/HeroStage';
import { KindVisual } from '@/components/KindVisual';
import { Photo } from '@/components/Photo';
import { PackageGrid } from '@/components/PackageCard';
import { Process } from '@/components/Process';
import { ProjectCard } from '@/components/ProjectCard';
import { Reveal, Words } from '@/components/Reveal';
import { Closing } from '@/components/sections';
import { useSite } from '@/data/SiteProvider';
import { useEntered } from '@/lib/intro';
import { usePageMeta } from '@/lib/meta';
import { formatPrice } from '@/lib/pricing';
import type { Service, ServiceKind } from '@/lib/types';

function Hero() {
  const { settings } = useSite();
  const entered = useEntered();
  return (
    <section className="wrap grid items-center gap-x-10 gap-y-10 pt-8 pb-16 lg:min-h-[min(calc(100dvh-4.75rem),56rem)] lg:grid-cols-[1fr_1.12fr] lg:py-10">
      <div>
        <Words as="h1" text={settings.heroTitle} play={entered} className="h-display max-w-[9ch]" />
        <div className={`hero-rest ${entered ? 'is-in' : ''}`}>
          <p className="mt-6 max-w-[46ch] text-[1.1rem] text-ink-2 sm:text-lg">{settings.heroText}</p>
          <div className="mt-8 grid grid-cols-2 gap-3 max-[21rem]:grid-cols-1 sm:flex">
            <ActionLink to="/order" className="max-sm:px-3">اطلب خدمتك</ActionLink>
            <ActionLink to="/work" tone="quiet" className="max-sm:px-3">شاهد أعمالنا</ActionLink>
          </div>
          <p className="mt-6 text-ink-2">ادفع <b className="num text-ink">{settings.depositPercent}%</b> عند البدء والباقي عند الاستلام.</p>
        </div>
      </div>
      <div className="flex min-h-0 lg:h-[min(calc(100dvh-10rem),44rem)]"><HeroStage /></div>
    </section>
  );
}

/** Each cell takes the shape of what it sells: tall reel, square post, wide browser. */
const CELL: Record<ServiceKind, { cell: string; visual: string; row?: boolean }> = {
  video: { cell: 'lg:col-span-4 lg:row-span-2', visual: 'min-h-72 flex-1' },
  posts: { cell: 'lg:col-span-4', visual: 'h-60' },
  carousel: { cell: 'lg:col-span-4', visual: 'h-60' },
  web: { cell: 'md:col-span-2 lg:col-span-8', visual: 'h-64 md:h-auto md:min-h-72 md:w-[58%]', row: true },
  promo: { cell: 'md:col-span-2 lg:col-span-12', visual: 'h-60 md:h-auto md:min-h-64 md:w-1/2', row: true },
};

function ServiceCell({ service }: { service: Service }) {
  const { settings } = useSite();
  const { visual, row } = CELL[service.kind];
  return (
    <Link to={`/services#${service.id}`} data-kind={service.kind} className={`group flex h-full overflow-hidden rounded-[1.75rem] bg-(--k-soft) transition-transform duration-300 ease-out active:scale-[0.99] ${row ? 'flex-col md:flex-row-reverse' : 'flex-col'}`}>
      <KindVisual kind={service.kind} className={visual} />
      <div className={`relative p-6 sm:p-7 ${row ? 'flex flex-1 flex-col justify-center' : ''}`}>
        <h3 className="h-card"><span className="footer-link">{service.name}</span></h3>
        <p className="mt-1.5 max-w-[40ch] text-ink-2">{service.short}</p>
        {settings.showPrices && service.price > 0 && (
          <p className="mt-3 font-semibold text-(--k-deep)">{service.priceFrom ? 'يبدأ من' : 'السعر'} <span className="num font-bold" dir="ltr">{formatPrice(service.price, settings)}</span></p>
        )}
      </div>
    </Link>
  );
}

function Services() {
  const { services } = useSite();
  if (!services.length) return null;
  // The shaped grid fits one service per kind; any other mix falls back to even cells.
  const shaped = services.length === 5 && new Set(services.map((s) => s.kind)).size === 5;
  return (
    <section className="section" aria-labelledby="services-title">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Words id="services-title" text="كل ما يحتاجه حسابك وموقعك" className="h-section" />
          <ActionLink to="/services" tone="quiet" size="sm">كل الخدمات والأسعار</ActionLink>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-12">
          {services.map((s, i) => (
            <Reveal key={s.id} variant="turn" delay={shaped ? [0, 0.08, 0.15, 0.05, 0][i] : 0} className={shaped ? CELL[s.kind].cell : 'lg:col-span-6'}>
              <ServiceCell service={s} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturedWork() {
  const { projects } = useSite();
  const picks = (projects.some((p) => p.featured) ? projects.filter((p) => p.featured) : projects).slice(0, 3);
  if (!picks.length) return null;
  const [lead, ...rest] = picks;
  return (
    <section className="section" aria-labelledby="work-title">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Words id="work-title" text="أعمال نقيسها بما تغيّر عند العميل" className="h-section max-w-[18ch]" />
          <ActionLink to="/work" tone="quiet" size="sm">كل الأعمال</ActionLink>
        </div>
        <Reveal className="mt-10"><ProjectCard project={lead} ratio="aspect-[4/3] md:aspect-[2/1]" headline="h-section !text-[clamp(1.5rem,1.1rem+1.4vw,2.2rem)]" /></Reveal>
        {rest.length > 0 && (
          <div className="mt-14 grid gap-x-6 gap-y-12 md:grid-cols-2">
            {rest.map((p, i) => <Reveal key={p.id} delay={i * 0.1}><ProjectCard project={p} /></Reveal>)}
          </div>
        )}
      </div>
    </section>
  );
}

function PackagesTeaser() {
  const { packages } = useSite();
  if (!packages.length) return null;
  return (
    <section className="section" aria-labelledby="packages-title">
      <div className="wrap">
        <Words id="packages-title" text="باقات تجمع الخدمات بسعر أقل" className="h-section" />
        <Reveal delay={0.1}><p className="mt-4 max-w-[60ch] text-lg text-ink-2">كل مربع ملوّن قطعة محتوى تستلمها. قارن السعر بشراء الخدمات منفصلة، أو <Link className="link text-ink" to="/order">اجمع خدماتك بنفسك</Link>.</p></Reveal>
        <Reveal className="mt-10"><PackageGrid /></Reveal>
      </div>
    </section>
  );
}

function AboutTeaser() {
  const { settings } = useSite();
  return (
    <section className="section" aria-labelledby="about-title">
      <div className="wrap grid items-center gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.25fr]">
        <Reveal variant="wipe">
          <div className="group aspect-[4/3] overflow-hidden rounded-[1.75rem]"><Photo name="camB" sizes="(min-width: 1024px) 560px, 100vw" alt="كاميرا سينمائية على حامل أمام خلفية رمادية" className="cover-photo size-full" /></div>
        </Reveal>
        <div>
          <Words id="about-title" text={settings.aboutTitle} className="h-section" />
          <Reveal delay={0.1}><p className="mt-5 max-w-[60ch] text-lg text-ink-2">{settings.aboutText.split('\n\n')[0]}</p></Reveal>
          <Reveal delay={0.18}><ActionLink to="/about" tone="quiet" className="mt-7">تعرّف علينا</ActionLink></Reveal>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  usePageMeta();
  return (
    <>
      <Hero />
      <Services />
      <FeaturedWork />
      <Process />
      <PackagesTeaser />
      <AboutTeaser />
      <Closing />
    </>
  );
}
