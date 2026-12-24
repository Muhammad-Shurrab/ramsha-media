import { describe, expect, it } from 'vitest';
import { packOrder, toOrder } from '@/data/normalize';
import { buildOrder, emptyForm, LIMITS, orderQuestions, orderTotal, stepErrors } from '@/lib/order';
import { seedContent } from '@/lib/seed';
import { orderMessage, questionnaireMessage, whatsappLink } from '@/lib/whatsapp';
import { filledForm } from './fixtures';

const { settings, services, packages } = seedContent;
const price = (id: string) => services.find((s) => s.id === id)!.price;
const build = (form = filledForm, s = settings) => buildOrder(form, seedContent, s, 'RM-ABC234');

describe('order form', () => {
  it('asks for what is missing at each step', () => {
    expect(stepErrors(0, emptyForm, seedContent, settings)).toHaveProperty('kind');
    expect(stepErrors(0, { ...emptyForm, kind: 'services' }, seedContent, settings)).toHaveProperty('services');
    expect(stepErrors(0, { ...emptyForm, kind: 'package', packageId: 'deleted' }, seedContent, settings)).toHaveProperty('packageId');
    expect(Object.keys(stepErrors(1, { ...filledForm, answers: {} }, seedContent, settings))).toContain('q-video-type');
    expect(stepErrors(2, { ...filledForm, channel: 'بريد إلكتروني', email: '' }, seedContent, settings)).toHaveProperty('email');
  });
  it('lets a complete form through', () => {
    for (const step of [0, 1, 2]) expect(stepErrors(step, filledForm, seedContent, settings)).toEqual({});
  });
  it('does not ask for a payment method when none is offered', () => {
    expect(stepErrors(2, { ...filledForm, payMethod: '' }, seedContent, { ...settings, payMethods: [] })).toEqual({});
  });
  it('totals services and uses the live offer price for packages', () => {
    expect(orderTotal(filledForm, seedContent).total).toBe(price('video') * 2 + price('carousel'));
    const deal = { ...packages[0], offer: { enabled: true, price: packages[0].price - 20, label: '', endsAt: '' } };
    expect(orderTotal({ ...emptyForm, kind: 'package', packageId: deal.id }, { services, packages: [deal] }).total).toBe(packages[0].price - 20);
  });
  it('asks package buyers the required questions only', () => {
    const groups = orderQuestions({ ...emptyForm, kind: 'package', packageId: packages[0].id }, seedContent);
    expect(groups.length).toBeGreaterThan(0);
    expect(groups.flatMap((g) => g.questions).every((q) => q.required)).toBe(true);
  });
  it('builds a clean record', () => {
    const order = build({ ...filledForm, name: `  ${'م'.repeat(200)}` });
    expect(order.phone).toBe('970591234567');
    expect(order.name).toHaveLength(LIMITS.name);
    expect(order.lines.map((l) => l.id)).toEqual(['video', 'carousel']);
    expect(order.answers).toContainEqual({ q: 'موضوع الكاروسيل', a: 'أنواع القهوة' });
  });
  it('sends no price when the site hides prices', () => {
    expect(build(filledForm, { ...settings, showPrices: false }).total).toBe(0);
  });
  it('comes back from storage exactly as it was sent', () => {
    const draft = { ...build(), answers: [{ q: 'سؤال', a: 'سطر أول\nسطر ثانٍ' }] };
    expect(toOrder('x', packOrder(draft), 1)).toMatchObject(draft);
  });
  it('survives order lines that were tampered with', () => {
    const [line] = toOrder('x', { lines: ['video\n-4\nabc\nمونتاج'] }, 1).lines;
    expect(line).toEqual({ id: 'video', qty: 1, price: 0, name: 'مونتاج' });
  });
});

describe('whatsapp', () => {
  it('writes every question and both payments into the message', () => {
    const text = questionnaireMessage('رمشة ميديا', 'باقة حضور', services[0].questions, settings);
    for (const q of services[0].questions) expect(text).toContain(q.label);
    expect(text).toContain('50% عند البدء');
    for (const method of settings.payMethods) expect(text).toContain(method);
  });
  it('sums up a sent order', () => {
    const text = orderMessage('رمشة ميديا', build(), settings);
    expect(text).toContain('RM-ABC234');
    expect(text).toContain('الدفعة الأولى');
  });
  it('makes a link that survives Arabic, new lines and symbols', () => {
    const link = whatsappLink('+970 59 123 4567', 'أهلاً & سهلاً\n50%');
    expect(link.startsWith('https://wa.me/970591234567?text=')).toBe(true);
    expect(new URL(link).searchParams.get('text')).toBe('أهلاً & سهلاً\n50%');
  });
});
