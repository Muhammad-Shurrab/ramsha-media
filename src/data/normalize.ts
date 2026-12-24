import { defaultSettings } from '@/lib/seed';
import type { Order, OrderDraft, Package, Project, Service, Settings } from '@/lib/types';

/** Stored documents may predate a field, so every read fills the gaps. */
export const toSettings = (raw: Partial<Settings> | undefined): Settings => ({
  ...defaultSettings,
  ...raw,
  socials: { ...defaultSettings.socials, ...raw?.socials },
});

export const toService = (raw: Partial<Service> & { id: string }): Service => ({
  kind: 'video', name: '', short: '', description: '', includes: [], price: 0, priceFrom: false,
  unit: '', delivery: '', questions: [], active: true, order: 0, ...raw,
});

export const toPackage = (raw: Partial<Package> & { id: string }): Package => ({
  name: '', tagline: '', price: 0, items: [], extras: [], featured: false, active: true, order: 0,
  ...raw,
  offer: { enabled: false, price: 0, label: '', endsAt: '', ...raw.offer },
});

export const toProject = (raw: Partial<Project> & { id: string }): Project => ({
  slug: raw.id, title: '', client: '', sector: '', year: '', summary: '', challenge: '', solution: '', impact: '',
  kinds: [], metrics: [], cover: '', art: 'coffee', gallery: [], videoUrl: '', liveUrl: '', quote: '', quoteBy: '',
  sample: false, featured: false, active: true, order: 0, ...raw,
});

export const byOrder = <T extends { order: number }>(items: T[]): T[] => [...items].sort((a, b) => a.order - b.order);

/**
 * The record a new order is stored as. Answers and lines become plain strings ("question\nanswer" and
 * "id\nqty\nprice\nname"), because security rules can cap a list of strings in one step but not a list of objects.
 */
export const packOrder = (draft: OrderDraft) => ({
  ...draft,
  answers: draft.answers.map(({ q, a }) => `${q}\n${a}`),
  lines: draft.lines.map(({ id, qty, price, name }) => `${id}\n${qty}\n${price}\n${name}`),
  status: 'new' as const,
  payment: 'unpaid' as const,
});

const positive = (value: string) => Math.max(0, Number(value) || 0);

export const toOrder = (id: string, raw: Record<string, unknown>, createdAt: number): Order => {
  const strings = (value: unknown) => (Array.isArray(value) ? value.map(String) : []);
  return {
    ref: '', kind: 'unsure', packageId: '', packageName: '', total: 0, priceFrom: false, currency: '$', depositPercent: 50,
    business: '', sector: '', goals: [], platforms: [], assets: [], description: '', links: '', deadline: '',
    name: '', phone: '', email: '', city: '', channel: '', payMethod: '',
    status: 'new', payment: 'unpaid', agreedPrice: 0, adminNote: '',
    ...raw,
    answers: strings(raw.answers).map((entry) => {
      const [q, ...rest] = entry.split('\n');
      return { q, a: rest.join('\n') };
    }),
    lines: strings(raw.lines).map((entry) => {
      const [lineId, qty = '', price = '', ...name] = entry.split('\n');
      return { id: lineId, qty: positive(qty) || 1, price: positive(price), name: name.join(' ') };
    }),
    id,
    createdAt,
  };
};
