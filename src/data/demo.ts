import { seedContent } from '@/lib/seed';
import type { Order, SiteContent } from '@/lib/types';
import { makeId } from '@/lib/validation';
import type { AdminBackend, AdminUser, Entity, PublicBackend } from './backend';
import { byOrder, packOrder, toOrder, toPackage, toProject, toService, toSettings } from './normalize';

const CONTENT = 'ramsha.demo.content';
const ORDERS = 'ramsha.demo.orders';
const MEDIA = 'ramsha.demo.media.';
const USER = 'ramsha.demo.user';

type StoredOrder = Record<string, unknown> & { id: string; createdAt: number };

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error('مساحة المتصفح ممتلئة. احذف بعض الصور التجريبية أو اربط Firebase.');
  }
  window.dispatchEvent(new CustomEvent('ramsha-demo', { detail: key }));
}

function content(): SiteContent {
  const raw = read<SiteContent>(CONTENT, seedContent);
  return {
    settings: toSettings(raw.settings),
    services: byOrder(raw.services.map(toService)),
    packages: byOrder(raw.packages.map(toPackage)),
    projects: byOrder(raw.projects.map(toProject)),
  };
}

const orders = (): Order[] =>
  read<StoredOrder[]>(ORDERS, []).map((o) => toOrder(o.id, o, o.createdAt)).sort((a, b) => b.createdAt - a.createdAt);

function watch(keys: string[], cb: () => void): () => void {
  const local = (e: Event) => keys.includes((e as CustomEvent<string>).detail) && cb();
  const other = (e: StorageEvent) => (e.key === null || keys.includes(e.key)) && cb();
  window.addEventListener('ramsha-demo', local);
  window.addEventListener('storage', other);
  return () => {
    window.removeEventListener('ramsha-demo', local);
    window.removeEventListener('storage', other);
  };
}

export const demoPublic: PublicBackend = {
  async load() {
    const all = content();
    return {
      settings: all.settings,
      services: all.services.filter((x) => x.active),
      packages: all.packages.filter((x) => x.active),
      projects: all.projects.filter((x) => x.active),
    };
  },
  async createOrder(draft) {
    await new Promise((r) => setTimeout(r, 500));
    const entry = { ...packOrder(draft), id: makeId(), createdAt: Date.now() };
    write(ORDERS, [...read<StoredOrder[]>(ORDERS, []), entry]);
  },
  async getMedia(id) {
    return read<string>(MEDIA + id, '');
  },
};

const demoUser: AdminUser = { uid: 'demo', email: 'وضع تجريبي', isAdmin: true };

export const demoAdmin: AdminBackend = {
  onUser(cb) {
    const emit = () => cb(read<boolean>(USER, false) ? demoUser : null);
    emit();
    return watch([USER], emit);
  },
  async signIn() {
    write(USER, true);
  },
  async signOut() {
    write(USER, false);
  },
  async resetPassword() {
    throw new Error('استعادة كلمة المرور تعمل بعد ربط Firebase.');
  },
  async changePassword() {
    throw new Error('تغيير كلمة المرور يعمل بعد ربط Firebase.');
  },
  async loadAll() {
    return { ...content(), seeded: true };
  },
  onOrders(cb) {
    const emit = () => cb(orders());
    emit();
    return watch([ORDERS], emit);
  },
  async saveSettings(settings) {
    write(CONTENT, { ...content(), settings });
  },
  async saveItem(collection, item) {
    const all = content();
    const list = all[collection] as Entity[];
    const exists = list.some((x) => x.id === item.id);
    write(CONTENT, { ...all, [collection]: exists ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item] });
  },
  async removeItem(collection, id) {
    const all = content();
    write(CONTENT, { ...all, [collection]: (all[collection] as Entity[]).filter((x) => x.id !== id) });
  },
  async updateOrder(id, patch) {
    write(ORDERS, read<StoredOrder[]>(ORDERS, []).map((o) => (o.id === id ? { ...o, ...patch } : o)));
  },
  async removeOrder(id) {
    write(ORDERS, read<StoredOrder[]>(ORDERS, []).filter((o) => o.id !== id));
  },
  async uploadImage(blob) {
    const url = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('تعذرت قراءة الصورة.'));
      reader.readAsDataURL(blob);
    });
    const id = makeId();
    write(MEDIA + id, url);
    return `media:${id}`;
  },
  async seed(seed) {
    write(CONTENT, seed);
  },
};
