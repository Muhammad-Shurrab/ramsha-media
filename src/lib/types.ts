export type ServiceKind = 'video' | 'posts' | 'carousel' | 'web' | 'promo';
export type ArtKey = 'coffee' | 'dental' | 'fashion' | 'food' | 'build' | 'gym';

export interface Question {
  id: string;
  label: string;
  type: 'text' | 'longtext' | 'number' | 'choice' | 'multi';
  options: string[];
  required: boolean;
}

export interface Service {
  id: string;
  kind: ServiceKind;
  name: string;
  short: string;
  description: string;
  includes: string[];
  price: number;
  priceFrom: boolean;
  unit: string;
  delivery: string;
  questions: Question[];
  active: boolean;
  order: number;
}

export interface PackageItem {
  serviceId: string;
  qty: number;
  label: string;
}

export interface Offer {
  enabled: boolean;
  price: number;
  label: string;
  /** yyyy-mm-dd, inclusive. Empty means no end date. */
  endsAt: string;
}

export interface Package {
  id: string;
  name: string;
  tagline: string;
  price: number;
  items: PackageItem[];
  extras: string[];
  featured: boolean;
  offer: Offer;
  active: boolean;
  order: number;
}

export interface Metric {
  label: string;
  before: number;
  after: number;
  unit: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  client: string;
  sector: string;
  year: string;
  summary: string;
  challenge: string;
  solution: string;
  impact: string;
  kinds: ServiceKind[];
  metrics: Metric[];
  /** Image URL, or `media:<id>` for images kept in Firestore. Empty falls back to `art`. */
  cover: string;
  art: ArtKey;
  gallery: string[];
  videoUrl: string;
  liveUrl: string;
  quote: string;
  quoteBy: string;
  /** Marks showcase content that is not a real client job. Shown to visitors. */
  sample: boolean;
  featured: boolean;
  active: boolean;
  order: number;
}

export type SocialKey = 'instagram' | 'facebook' | 'tiktok' | 'youtube' | 'snapchat' | 'x' | 'linkedin' | 'behance' | 'telegram';

export interface Settings {
  brandName: string;
  heroTitle: string;
  heroText: string;
  aboutTitle: string;
  aboutText: string;
  promises: { title: string; text: string }[];
  stats: { value: string; label: string }[];
  faq: { q: string; a: string }[];
  whatsapp: string;
  email: string;
  phone: string;
  location: string;
  hours: string;
  socials: Record<SocialKey, string>;
  currencySymbol: string;
  currencyAfter: boolean;
  depositPercent: number;
  payMethods: string[];
  payNote: string;
  announcementOn: boolean;
  announcementText: string;
  announcementLink: string;
  acceptOrders: boolean;
  closedMessage: string;
  showPrices: boolean;
  showWhatsapp: boolean;
  maintenance: boolean;
  maintenanceText: string;
  seoTitle: string;
  seoDescription: string;
}

export interface SiteContent {
  settings: Settings;
  services: Service[];
  packages: Package[];
  projects: Project[];
}

export type CollectionName = 'services' | 'packages' | 'projects';

export type OrderStatus = 'new' | 'contacted' | 'in_progress' | 'delivered' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'deposit' | 'paid';
export type OrderKind = 'package' | 'services' | 'unsure';

export interface OrderLine {
  id: string;
  name: string;
  qty: number;
  price: number;
}

/** What a visitor submits. */
export interface OrderDraft {
  ref: string;
  kind: OrderKind;
  packageId: string;
  packageName: string;
  lines: OrderLine[];
  /** 0 when the price is agreed later. */
  total: number;
  priceFrom: boolean;
  currency: string;
  depositPercent: number;
  business: string;
  sector: string;
  goals: string[];
  platforms: string[];
  assets: string[];
  description: string;
  links: string;
  deadline: string;
  answers: { q: string; a: string }[];
  name: string;
  phone: string;
  email: string;
  city: string;
  channel: string;
  payMethod: string;
}

export interface Order extends OrderDraft {
  id: string;
  createdAt: number;
  status: OrderStatus;
  payment: PaymentStatus;
  agreedPrice: number;
  adminNote: string;
}
