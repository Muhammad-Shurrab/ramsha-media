import { describe, expect, it } from 'vitest';
import { formatPrice, offerDaysLeft, offerIsLive, packagePrice, separatePrice, splitPayment, toDay } from '@/lib/pricing';
import { seedContent } from '@/lib/seed';
import type { Offer, Package } from '@/lib/types';

const plain = (s: string) => s.replace(/[\u2066-\u2069]/g, '');
const noon = new Date(2026, 11, 23, 12);
const offer = (patch: Partial<Offer> = {}): Offer => ({ enabled: true, price: 80, label: '', endsAt: '', ...patch });
const pkg = (o: Offer): Package => ({ ...seedContent.packages[0], price: 100, offer: o });

describe('prices', () => {
  it('formats both currency positions', () => {
    expect(plain(formatPrice(1250, { currencySymbol: '$', currencyAfter: false }))).toBe('$1,250');
    expect(plain(formatPrice(99.5, { currencySymbol: 'د.أ', currencyAfter: true }))).toBe('99.5 د.أ');
  });
  it('isolates each currency in its own reading direction', () => {
    expect(formatPrice(5, { currencySymbol: '$', currencyAfter: false }).startsWith('\u2066')).toBe(true);
    expect(formatPrice(5, { currencySymbol: 'ر.س', currencyAfter: true }).startsWith('\u2067')).toBe(true);
  });
  it('splits payments without losing a cent', () => {
    for (const total of [150, 99.99, 33.33, 0.01, 1234.56]) {
      for (const pct of [0, 30, 33, 50, 100]) {
        const { deposit, rest } = splitPayment(total, pct);
        expect(Math.round((deposit + rest) * 100)).toBe(Math.round(total * 100));
      }
    }
    expect(splitPayment(100, 150)).toEqual({ deposit: 100, rest: 0 });
  });
  it('adds up what the items cost one by one', () => {
    const [video, posts] = seedContent.services;
    expect(separatePrice({ ...pkg(offer()), items: [{ serviceId: video.id, qty: 2, label: '' }, { serviceId: posts.id, qty: 3, label: '' }, { serviceId: 'gone', qty: 9, label: '' }] }, seedContent.services)).toBe(video.price * 2 + posts.price * 3);
  });
  it('starts every package below the price of its items', () => {
    for (const p of seedContent.packages) expect(p.price).toBeLessThan(separatePrice(p, seedContent.services));
  });
});

describe('offers', () => {
  it('runs through its last day and stops the next', () => {
    expect(offerIsLive(offer({ endsAt: '2026-12-23' }), 100, new Date(2026, 11, 23, 23, 59))).toBe(true);
    expect(offerIsLive(offer({ endsAt: '2026-12-23' }), 100, new Date(2026, 11, 24, 0, 1))).toBe(false);
    expect(packagePrice(pkg(offer({ endsAt: '2026-12-22' })), noon)).toBe(100);
    expect(packagePrice(pkg(offer()), noon)).toBe(80);
  });
  it('ignores offers that are off, free or not cheaper', () => {
    expect(offerIsLive(offer({ enabled: false }), 100, noon)).toBe(false);
    expect(offerIsLive(offer({ price: 0 }), 100, noon)).toBe(false);
    expect(offerIsLive(offer({ price: 100 }), 100, noon)).toBe(false);
  });
  it('counts days including today', () => {
    expect(offerDaysLeft(offer(), noon)).toBeNull();
    expect(offerDaysLeft(offer({ endsAt: '2026-12-23' }), noon)).toBe(1);
    expect(offerDaysLeft(offer({ endsAt: '2027-01-01' }), noon)).toBe(10);
    expect(toDay(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});
