import { packagePrice } from './pricing';
import type { OrderDraft, OrderKind, OrderLine, Package, Question, Service, Settings } from './types';
import { emailError, normalizePhone, phoneError } from './validation';

export interface OrderForm {
  kind: OrderKind | '';
  packageId: string;
  qty: Record<string, number>;
  business: string;
  sector: string;
  goals: string[];
  platforms: string[];
  assets: string[];
  description: string;
  links: string;
  deadline: string;
  answers: Record<string, string | string[]>;
  name: string;
  phone: string;
  email: string;
  city: string;
  channel: string;
  payMethod: string;
}

export const emptyForm: OrderForm = {
  kind: '', packageId: '', qty: {}, business: '', sector: '', goals: [], platforms: [], assets: [], description: '', links: '',
  deadline: '', answers: {}, name: '', phone: '', email: '', city: '', channel: 'واتساب', payMethod: '',
};

/** Same limits as firestore.rules, so a form that passes here is never refused there. */
export const LIMITS = { business: 120, sector: 80, description: 2000, links: 1000, answer: 500, name: 80, phone: 25, email: 120, city: 80, payMethod: 120 } as const;
export const MAX_QTY = 99;
const MAX_LINES = 10;
const MAX_ANSWERS = 60;

export const GOALS = ['زيادة الطلبات والمبيعات', 'رسائل وحجوزات أكثر', 'التعريف بمشروع جديد', 'زيادة المتابعين والتفاعل', 'تجديد شكل الحساب'];
export const PLATFORMS = ['إنستغرام', 'فيسبوك', 'تيك توك', 'يوتيوب', 'سناب شات', 'لينكدإن', 'موقع إلكتروني'];
export const ASSETS = ['شعار', 'ألوان وهوية', 'صور', 'فيديوهات خام', 'نصوص جاهزة'];
export const CHANNELS = ['واتساب', 'مكالمة', 'بريد إلكتروني'];

type Catalog = { services: Service[]; packages: Package[] };

export function orderLines(form: OrderForm, { services }: Catalog): OrderLine[] {
  if (form.kind !== 'services') return [];
  return services.filter((s) => (form.qty[s.id] ?? 0) > 0).map((s) => ({ id: s.id, name: s.name, qty: form.qty[s.id], price: s.price })).slice(0, MAX_LINES);
}

export function orderTotal(form: OrderForm, catalog: Catalog): { total: number; priceFrom: boolean } {
  if (form.kind === 'package') {
    const pkg = catalog.packages.find((p) => p.id === form.packageId);
    return { total: pkg ? packagePrice(pkg) : 0, priceFrom: false };
  }
  const lines = orderLines(form, catalog);
  const chosen = catalog.services.filter((s) => lines.some((l) => l.id === s.id));
  return { total: lines.reduce((sum, l) => sum + l.price * l.qty, 0), priceFrom: chosen.some((s) => s.priceFrom || s.price === 0) };
}

/** Questions grouped by service. A package asks only what is needed to start. */
export function orderQuestions(form: OrderForm, { services, packages }: Catalog): { service: Service; questions: Question[] }[] {
  let ids: string[] = [];
  if (form.kind === 'package') ids = packages.find((p) => p.id === form.packageId)?.items.map((i) => i.serviceId) ?? [];
  if (form.kind === 'services') ids = Object.keys(form.qty).filter((id) => form.qty[id] > 0);
  return services
    .filter((s) => ids.includes(s.id))
    .map((service) => ({ service, questions: form.kind === 'package' ? service.questions.filter((q) => q.required) : service.questions }))
    .filter((g) => g.questions.length > 0);
}

export type Errors = Record<string, string>;
const answered = (value: string | string[] | undefined) => (Array.isArray(value) ? value.length > 0 : Boolean(value?.trim()));

export function stepErrors(step: number, form: OrderForm, catalog: Catalog, settings: Settings): Errors {
  const errors: Errors = {};
  if (step === 0) {
    if (!form.kind) errors.kind = 'اختر باقة أو خدمة، أو اطلب مساعدتنا في الاختيار.';
    if (form.kind === 'package' && !catalog.packages.some((p) => p.id === form.packageId)) errors.packageId = 'اختر الباقة التي تناسبك.';
    if (form.kind === 'services' && orderLines(form, catalog).length === 0) errors.services = 'أضف خدمة واحدة على الأقل.';
  }
  if (step === 1) {
    if (!form.business.trim()) errors.business = 'اكتب اسم مشروعك أو نشاطك.';
    if (!form.goals.length) errors.goals = 'اختر هدفاً واحداً على الأقل.';
    if (form.kind === 'unsure' && form.description.trim().length < 10) errors.description = 'صف لنا ما تحتاجه بجملة أو جملتين.';
    for (const { questions } of orderQuestions(form, catalog)) {
      for (const q of questions) if (q.required && !answered(form.answers[q.id])) errors[`q-${q.id}`] = 'هذا السؤال مطلوب.';
    }
  }
  if (step === 2) {
    if (form.name.trim().length < 2) errors.name = 'اكتب اسمك.';
    const phone = phoneError(form.phone);
    if (phone) errors.phone = phone;
    const email = emailError(form.email);
    if (email) errors.email = email;
    else if (form.channel === 'بريد إلكتروني' && !form.email.trim()) errors.email = 'اخترت التواصل بالبريد، فاكتب بريدك.';
    if (settings.payMethods.length && !settings.payMethods.includes(form.payMethod)) errors.payMethod = 'اختر طريقة الدفع المناسبة لك.';
  }
  return errors;
}

export function buildOrder(form: OrderForm, catalog: Catalog, settings: Settings, ref: string): OrderDraft {
  const kind = form.kind || 'unsure';
  const pkg = kind === 'package' ? catalog.packages.find((p) => p.id === form.packageId) : undefined;
  const { total, priceFrom } = orderTotal(form, catalog);
  const cut = (value: string, max: number) => value.trim().slice(0, max);
  return {
    ref,
    kind,
    packageId: pkg?.id ?? '',
    packageName: pkg?.name ?? '',
    lines: orderLines(form, catalog),
    total: settings.showPrices ? total : 0,
    priceFrom,
    currency: settings.currencySymbol,
    depositPercent: settings.depositPercent,
    business: cut(form.business, LIMITS.business),
    sector: cut(form.sector, LIMITS.sector),
    goals: form.goals,
    platforms: form.platforms,
    assets: form.assets,
    description: cut(form.description, LIMITS.description),
    links: cut(form.links, LIMITS.links),
    deadline: form.deadline,
    answers: orderQuestions(form, catalog).flatMap(({ questions }) =>
      questions.filter((q) => answered(form.answers[q.id])).map((q) => {
        const value = form.answers[q.id];
        return { q: q.label, a: cut(Array.isArray(value) ? value.join('، ') : value, LIMITS.answer) };
      }),
    ).slice(0, MAX_ANSWERS),
    name: cut(form.name, LIMITS.name),
    phone: normalizePhone(form.phone),
    email: cut(form.email, LIMITS.email),
    city: cut(form.city, LIMITS.city),
    channel: form.channel,
    payMethod: cut(form.payMethod, LIMITS.payMethod),
  };
}
