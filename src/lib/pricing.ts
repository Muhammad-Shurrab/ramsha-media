import type { Offer, Package, Service, Settings } from './types';

type Money = Pick<Settings, 'currencySymbol' | 'currencyAfter'>;

/** Isolated in its own direction, so "$50" and "50 د.أ" both read correctly inside Arabic text. */
export function formatPrice(amount: number, { currencySymbol, currencyAfter }: Money): string {
  const n = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(amount);
  const text = currencyAfter ? `${n} ${currencySymbol}` : `${currencySymbol}${n}`;
  return `${/[\u0600-\u06FF]/.test(currencySymbol) ? '\u2067' : '\u2066'}${text}\u2069`;
}

/** Local calendar date as yyyy-mm-dd. */
export function toDay(date: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

export function offerIsLive(offer: Offer, price: number, now = new Date()): boolean {
  if (!offer.enabled || offer.price <= 0 || offer.price >= price) return false;
  return !offer.endsAt || offer.endsAt >= toDay(now);
}

/** Whole days left including today, or null when the offer is open-ended. */
export function offerDaysLeft(offer: Offer, now = new Date()): number | null {
  if (!offer.endsAt) return null;
  const [y, m, d] = offer.endsAt.split('-').map(Number);
  const end = Date.UTC(y, m - 1, d);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.round((end - today) / 86_400_000)) + 1;
}

export function packagePrice(pkg: Package, now = new Date()): number {
  return offerIsLive(pkg.offer, pkg.price, now) ? pkg.offer.price : pkg.price;
}

/** What the same items cost one by one, from the live service prices. */
export function separatePrice(pkg: Package, services: Service[]): number {
  return pkg.items.reduce((sum, item) => {
    const service = services.find((s) => s.id === item.serviceId);
    return sum + (service ? service.price * item.qty : 0);
  }, 0);
}

export function splitPayment(total: number, depositPercent: number): { deposit: number; rest: number } {
  const pct = Math.min(100, Math.max(0, depositPercent));
  const deposit = Math.round(total * pct) / 100;
  return { deposit, rest: Math.round((total - deposit) * 100) / 100 };
}
