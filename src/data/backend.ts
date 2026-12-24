import type { CollectionName, Order, OrderDraft, Package, Project, Service, Settings, SiteContent } from '@/lib/types';
import { isDemo } from './config';

export interface PublicBackend {
  load(): Promise<SiteContent>;
  createOrder(draft: OrderDraft): Promise<void>;
  getMedia(id: string): Promise<string>;
}

export interface AdminUser {
  uid: string;
  email: string;
  isAdmin: boolean;
}

export type Entity = Service | Package | Project;
export type OrderPatch = Partial<Pick<Order, 'status' | 'payment' | 'agreedPrice' | 'adminNote'>>;

export interface AdminBackend {
  onUser(cb: (user: AdminUser | null) => void): () => void;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  resetPassword(email: string): Promise<void>;
  changePassword(current: string, next: string): Promise<void>;
  /** Everything, hidden items included. `seeded` is false until settings were saved once. */
  loadAll(): Promise<SiteContent & { seeded: boolean }>;
  onOrders(cb: (orders: Order[]) => void, onError: (e: unknown) => void): () => void;
  saveSettings(settings: Settings): Promise<void>;
  saveItem(collection: CollectionName, item: Entity): Promise<void>;
  removeItem(collection: CollectionName, id: string): Promise<void>;
  updateOrder(id: string, patch: OrderPatch): Promise<void>;
  removeOrder(id: string): Promise<void>;
  /** Stores an image and returns the reference to save on the item. */
  uploadImage(blob: Blob): Promise<string>;
  seed(content: SiteContent): Promise<void>;
}

let publicBackend: Promise<PublicBackend> | undefined;
export function getPublicBackend(): Promise<PublicBackend> {
  publicBackend ??= isDemo
    ? import('./demo').then((m) => m.demoPublic)
    : import('./firebasePublic').then((m) => m.firebasePublic);
  return publicBackend;
}

let adminBackend: Promise<AdminBackend> | undefined;
export function getAdminBackend(): Promise<AdminBackend> {
  adminBackend ??= isDemo
    ? import('./demo').then((m) => m.demoAdmin)
    : import('./firebaseAdmin').then((m) => m.firebaseAdmin);
  return adminBackend;
}
