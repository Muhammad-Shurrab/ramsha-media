import { formatPrice, splitPayment } from './pricing';
import type { OrderDraft, Question, Settings } from './types';
import { normalizePhone } from './validation';

export function whatsappLink(number: string, text: string): string {
  return `https://wa.me/${normalizePhone(number)}?text=${encodeURIComponent(text)}`;
}

/** The questionnaire as a message the client fills in inside WhatsApp. */
export function questionnaireMessage(brand: string, wanted: string, questions: Question[], settings: Settings): string {
  const base = [
    'الاسم:',
    'اسم المشروع ومجاله:',
    'الهدف من الطلب:',
    ...questions.map((q) => (q.options.length ? `${q.label} (${q.options.join(' / ')}):` : `${q.label}:`)),
    'موعد التسليم المطلوب:',
    `طريقة الدفع المناسبة (${settings.payMethods.join(' / ')}):`,
    'روابط أو أمثلة تعجبك:',
  ];
  return [
    `مرحباً ${brand}، أريد طلب: ${wanted}`,
    '',
    'هذه إجاباتي:',
    ...base.map((line, i) => `${i + 1}. ${line} `),
    '',
    `أعرف أن الدفع ${settings.depositPercent}% عند البدء و${100 - settings.depositPercent}% عند الاستلام.`,
  ].join('\n');
}

export function orderMessage(brand: string, order: OrderDraft, settings: Settings): string {
  const lines = [`مرحباً ${brand}، أرسلت طلباً من الموقع.`, `رقم الطلب: ${order.ref}`, `الاسم: ${order.name}`];
  if (order.packageName) lines.push(`الباقة: ${order.packageName}`);
  if (order.lines.length && order.kind === 'services') {
    lines.push(`الخدمات: ${order.lines.map((l) => (l.qty > 1 ? `${l.name} × ${l.qty}` : l.name)).join('، ')}`);
  }
  if (order.kind === 'unsure') lines.push('أحتاج مساعدة في اختيار الخدمة المناسبة.');
  lines.push(`المشروع: ${order.business}${order.sector ? ` (${order.sector})` : ''}`);
  if (order.total > 0) {
    const { deposit, rest } = splitPayment(order.total, order.depositPercent);
    lines.push(
      `السعر${order.priceFrom ? ' المبدئي' : ''}: ${formatPrice(order.total, settings)}`,
      `الدفعة الأولى: ${formatPrice(deposit, settings)}، وعند الاستلام: ${formatPrice(rest, settings)}`,
    );
  }
  return lines.join('\n');
}
