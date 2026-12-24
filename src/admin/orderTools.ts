import { packagePrice, splitPayment } from '@/lib/pricing';
import type { Order, OrderStatus, PaymentStatus, SiteContent } from '@/lib/types';

export const STATUS_LABEL: Record<OrderStatus, string> = {
  new: 'جديد', contacted: 'تم التواصل', in_progress: 'قيد التنفيذ', delivered: 'تم التسليم', cancelled: 'ملغي',
};
export const PAYMENT_LABEL: Record<PaymentStatus, string> = { unpaid: 'لم يدفع', deposit: 'دفع الدفعة الأولى', paid: 'دفع كاملاً' };

/** The figure the work is billed on: what was agreed, or what the site quoted. */
export const orderValue = (order: Order): number => order.agreedPrice || order.total;

export function orderMoney(order: Order): { value: number; collected: number; due: number } {
  const value = orderValue(order);
  const collected = order.payment === 'paid' ? value : order.payment === 'deposit' ? splitPayment(value, order.depositPercent).deposit : 0;
  return { value, collected, due: order.status === 'cancelled' ? 0 : Math.round((value - collected) * 100) / 100 };
}

/** What the request costs at today's list prices, or null when it can't be worked out. */
export function listPrice(order: Order, { packages, services }: SiteContent): number | null {
  if (order.kind === 'package') {
    const pkg = packages.find((p) => p.id === order.packageId);
    return pkg ? packagePrice(pkg) : null;
  }
  if (order.kind === 'unsure') return null;
  let sum = 0;
  for (const line of order.lines) {
    const service = services.find((s) => s.id === line.id);
    if (!service) return null;
    sum += service.price * line.qty;
  }
  return sum;
}

export function orderTitle(order: Order): string {
  if (order.kind === 'package') return `باقة ${order.packageName}`;
  if (order.kind === 'services') return order.lines.map((l) => (l.qty > 1 ? `${l.name} ×${l.qty}` : l.name)).join('، ');
  return 'يحتاج مساعدة في الاختيار';
}

/** Most requested packages and services, highest first. */
export function demand(orders: Order[]): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  const add = (name: string) => counts.set(name, (counts.get(name) ?? 0) + 1);
  for (const order of orders) {
    if (order.kind === 'package') add(`باقة ${order.packageName}`);
    else for (const line of order.lines) add(line.name);
  }
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
}

const dateTime = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
const dateOnly = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'short', year: 'numeric' });
export const formatDateTime = (time: number): string => dateTime.format(time);
export const formatDate = (time: number): string => dateOnly.format(time);

/** Quotes a cell, and defuses text a spreadsheet would run as a formula. */
export function csvCell(value: string | number): string {
  let text = String(value);
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function ordersCsv(orders: Order[]): string {
  const head = ['رقم الطلب', 'التاريخ', 'الاسم', 'الواتساب', 'البريد', 'المدينة', 'المشروع', 'المجال', 'المطلوب', 'السعر', 'العملة', 'المحصّل', 'الحالة', 'الدفع', 'طريقة الدفع', 'التفاصيل', 'ملاحظات'];
  const rows = orders.map((o) => [
    o.ref, new Date(o.createdAt).toISOString().slice(0, 16).replace('T', ' '), o.name, o.phone, o.email, o.city, o.business, o.sector, orderTitle(o),
    orderValue(o), o.currency, orderMoney(o).collected, STATUS_LABEL[o.status], PAYMENT_LABEL[o.payment], o.payMethod, o.description, o.adminNote,
  ]);
  // The byte-order mark makes Excel read the Arabic text correctly.
  return `\uFEFF${[head, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')}`;
}

export function download(name: string, text: string, type: string): void {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
