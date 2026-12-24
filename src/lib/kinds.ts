import type { ServiceKind } from './types';

export const KINDS: ServiceKind[] = ['video', 'posts', 'carousel', 'web', 'promo'];

export const KIND_LABEL: Record<ServiceKind, string> = {
  video: 'مونتاج',
  posts: 'بوستات',
  carousel: 'كاروسيل',
  web: 'مواقع',
  promo: 'ترويج',
};
