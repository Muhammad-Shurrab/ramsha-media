import { describe, expect, it } from 'vitest';
import { csvCell, demand, listPrice, orderMoney, ordersCsv, orderTitle } from '@/admin/orderTools';
import { cleanSettings, parseBackup, settingsProblem } from '@/admin/SettingsPage';
import { moved } from '@/admin/ui';
import { seedContent } from '@/lib/seed';
import { savedOrder } from './fixtures';

const { settings } = seedContent;

describe('order money', () => {
  it('follows the payment status and the agreed price', () => {
    expect(orderMoney(savedOrder())).toEqual({ value: 50, collected: 0, due: 50 });
    expect(orderMoney(savedOrder({ agreedPrice: 90, payment: 'deposit' }))).toEqual({ value: 90, collected: 45, due: 45 });
    expect(orderMoney(savedOrder({ payment: 'paid' }))).toEqual({ value: 50, collected: 50, due: 0 });
    expect(orderMoney(savedOrder({ status: 'cancelled' })).due).toBe(0);
  });
  it('compares the order with today’s price list', () => {
    const video = seedContent.services.find((s) => s.id === 'video')!;
    expect(listPrice(savedOrder(), seedContent)).toBe(video.price * 2);
    expect(listPrice(savedOrder({ kind: 'package', packageId: 'gone' }), seedContent)).toBeNull();
    expect(listPrice(savedOrder({ kind: 'unsure', lines: [] }), seedContent)).toBeNull();
  });
  it('ranks what clients ask for', () => {
    const list = demand([savedOrder(), savedOrder({ kind: 'package', packageName: 'حضور', lines: [] }), savedOrder()]);
    expect(list).toEqual([{ name: 'مونتاج فيديو وريلز', count: 2 }, { name: 'باقة حضور', count: 1 }]);
    expect(orderTitle(savedOrder())).toBe('مونتاج فيديو وريلز ×2');
  });
});

describe('spreadsheet export', () => {
  it('escapes quotes and defuses formulas typed by a visitor', () => {
    expect(csvCell('قال "نعم"')).toBe('"قال ""نعم"""');
    for (const bad of ['=HYPERLINK("x")', '+1', '-1', '@SUM(A1)', '\t=1']) expect(csvCell(bad)).toMatch(/^"'/);
    expect(csvCell(-5)).toBe('"-5"');
  });
  it('keeps one row per order even with line breaks', () => {
    const csv = ordersCsv([savedOrder({ description: 'أول\nثاني' }), savedOrder()]);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv.split('\r\n')).toHaveLength(3);
  });
});

describe('settings', () => {
  it('finds problems before saving', () => {
    expect(settingsProblem(settings)).toBeNull();
    expect(settingsProblem({ ...settings, whatsapp: '0599' })?.tab).toBe('contact');
    expect(settingsProblem({ ...settings, socials: { ...settings.socials, x: 'javascript:1' } })?.tab).toBe('contact');
    expect(settingsProblem({ ...settings, brandName: ' ' })?.tab).toBe('texts');
  });
  it('cleans what is stored', () => {
    const s = cleanSettings({ ...settings, whatsapp: '+970 59 123 4567', announcementLink: '//evil.test', socials: { ...settings.socials, instagram: 'instagram.com/a' }, faq: [{ q: '', a: 'x' }, { q: 'س', a: 'ج' }] });
    expect(s.whatsapp).toBe('970591234567');
    expect(s.socials.instagram).toBe('https://instagram.com/a');
    expect(s.faq).toEqual([{ q: 'س', a: 'ج' }]);
    expect(cleanSettings({ ...settings, announcementLink: '/packages' }).announcementLink).toBe('/packages');
  });
  it('restores its own backup and refuses other files', () => {
    expect(parseBackup(JSON.stringify(seedContent))).toEqual(seedContent);
    for (const bad of ['{}', '[]', 'x', JSON.stringify({ ...seedContent, services: [{ id: '../a' }] })]) expect(() => parseBackup(bad)).toThrow();
  });
});

describe('ordering', () => {
  it('saves only the items that moved', () => {
    const list = ['a', 'b', 'c', 'd'].map((id, i) => ({ id, order: i + 1 }));
    expect(moved(list, 0, 1)).toEqual([{ id: 'b', order: 1 }, { id: 'a', order: 2 }]);
  });
});
