import { CheckIcon } from '@phosphor-icons/react';
import { useSite } from '@/data/SiteProvider';
import { formatPrice, offerDaysLeft, offerIsLive, packagePrice, separatePrice, splitPayment } from '@/lib/pricing';
import type { Package, ServiceKind } from '@/lib/types';
import { ActionLink } from './ActionLink';

function daysText(n: number): string {
  if (n === 1) return 'ينتهي اليوم';
  if (n === 2) return 'باقي يومان';
  return `باقي ${n} ${n <= 10 ? 'أيام' : 'يوماً'}`;
}

/** The package drawn as a timeline: one clip per piece, in the colour of its service. */
export function PackageClips({ pkg, className = '' }: { pkg: Package; className?: string }) {
  const { services } = useSite();
  return (
    <div aria-hidden="true" className={`flex h-9 gap-[3px] ${className}`}>
      {pkg.items.flatMap((item, n) => {
        const kind: ServiceKind = services.find((s) => s.id === item.serviceId)?.kind ?? 'posts';
        return Array.from({ length: Math.min(item.qty, 24) }, (_, i) => (
          <span key={`${n}-${i}`} data-kind={kind} className="h-full rounded-[4px] bg-(--k)" style={{ flexGrow: kind === 'web' ? 5 : kind === 'promo' ? 3 : 1, flexBasis: 0 }} />
        ));
      })}
    </div>
  );
}

export function PackageCard({ pkg }: { pkg: Package }) {
  const { services, settings } = useSite();
  const live = offerIsLive(pkg.offer, pkg.price);
  const price = packagePrice(pkg);
  const separate = separatePrice(pkg, services);
  const days = live ? offerDaysLeft(pkg.offer) : null;
  const { deposit, rest } = splitPayment(price, settings.depositPercent);
  const money = (n: number) => formatPrice(n, settings);
  return (
    <article className={`flex h-full flex-col rounded-[1.75rem] p-6 sm:p-8 ${pkg.featured ? 'bg-white shadow-lift ring-2 ring-ink' : 'bg-white/75 ring-1 ring-line'}`}>
      <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
        <h3 className="text-2xl font-extrabold">{pkg.name}</h3>
        {live ? <span className="rounded-lg bg-coral px-3 py-1 text-[0.9rem] font-bold">{pkg.offer.label || 'عرض خاص'}{days !== null && `، ${daysText(days)}`}</span>
          : pkg.featured && <span className="rounded-lg bg-ink px-3 py-1 text-[0.9rem] font-semibold text-white">نرشحها لك</span>}
      </div>
      <p className="mt-2 text-ink-2">{pkg.tagline}</p>
      <PackageClips pkg={pkg} className="mt-6" />
      <ul className="mt-5 grid gap-2.5">
        {pkg.items.map((item, i) => {
          const kind = services.find((s) => s.id === item.serviceId)?.kind;
          return (
            <li key={`${item.serviceId}-${i}`} data-kind={kind} className="flex items-center gap-3">
              <span className="size-3 flex-none rounded-[3px] bg-(--k,var(--color-ink))" />
              <span>{item.label}{item.qty > 1 && <> <span className="num font-bold" dir="ltr">×{item.qty}</span></>}</span>
            </li>
          );
        })}
        {pkg.extras.map((extra) => <li key={extra} className="flex items-center gap-3 text-ink-2"><CheckIcon size={14} weight="bold" className="-mx-px flex-none" aria-hidden="true" />{extra}</li>)}
      </ul>
      <div className="mt-auto pt-7">
        {settings.showPrices && price > 0 ? (
          <>
            <p className="flex flex-wrap items-baseline gap-x-3">
              <span className="num text-5xl leading-tight font-extrabold" dir="ltr">{money(price)}</span>
              {live && <s className="num text-xl text-ink-3" dir="ltr">{money(pkg.price)}</s>}
            </p>
            {separate > price && <p className="mt-1 text-ink-2">سعر نفس الخدمات منفصلة <span className="num" dir="ltr">{money(separate)}</span>، توفّر <b className="num text-good" dir="ltr">{money(separate - price)}</b></p>}
            <p className="mt-1 text-ink-2">
              {rest > 0 ? <><span className="num" dir="ltr">{money(deposit)}</span> عند البدء و<span className="num" dir="ltr">{money(rest)}</span> عند الاستلام</> : 'الدفع كاملاً عند البدء'}
            </p>
          </>
        ) : <p className="font-display text-xl font-bold">السعر حسب التفاصيل</p>}
        <ActionLink to={`/order?package=${pkg.id}`} tone={pkg.featured ? 'primary' : 'quiet'} className="mt-5 w-full">اطلب باقة {pkg.name}</ActionLink>
      </div>
    </article>
  );
}

export function PackageGrid() {
  const { packages } = useSite();
  if (!packages.length) return <p className="rounded-2xl bg-white/75 p-8 text-ink-2 ring-1 ring-line">لا توجد باقات معروضة الآن. اختر الخدمات التي تحتاجها ونرسل لك سعراً مناسباً.</p>;
  return (
    <ul className={`grid gap-6 ${packages.length > 1 ? 'lg:grid-cols-2' : 'max-w-xl'} ${packages.length % 3 === 0 || packages.length > 4 ? 'xl:grid-cols-3' : ''}`}>
      {packages.map((pkg) => <li key={pkg.id}><PackageCard pkg={pkg} /></li>)}
    </ul>
  );
}
