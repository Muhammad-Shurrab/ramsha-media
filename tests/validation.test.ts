import { describe, expect, it } from 'vitest';
import { emailError, latinDigits, makeId, makeRef, normalizePhone, phoneError, safeUrl, slugify } from '@/lib/validation';

describe('phone numbers', () => {
  it('reads Arabic and Persian digits and the 00 prefix', () => {
    expect(latinDigits('٠٥٩ ۱۲۳')).toBe('059 123');
    expect(normalizePhone('٠٠٩٧٠ ٥٩-١٢٣ ٤٥٦٧')).toBe('970591234567');
    expect(normalizePhone('+970 (59) 123 4567')).toBe('970591234567');
  });
  it.each(['+970 59 123 4567', '00962791234567', '٩٦٦٥٠١٢٣٤٥٦٧'])('accepts %s', (v) => expect(phoneError(v)).toBe(''));
  it.each(['', '0591234567', '12345', '97059123456789012', 'abc970591234'])('rejects %s', (v) => expect(phoneError(v)).not.toBe(''));
});

describe('email and links', () => {
  it('treats email as optional but checks its shape', () => {
    expect(emailError('')).toBe('');
    expect(emailError('name@mail.com')).toBe('');
    for (const bad of ['name', 'name@', 'na me@mail.com', 'name@mail']) expect(emailError(bad)).not.toBe('');
  });
  it('only ever returns web links', () => {
    expect(safeUrl('instagram.com/ramsha')).toBe('https://instagram.com/ramsha');
    expect(safeUrl('http://a.test/x')).toBe('http://a.test/x');
    for (const bad of ['', 'javascript:alert(1)', 'data:text/html,x', 'ftp://a.test', 'http://']) expect(safeUrl(bad)).toBe('');
  });
});

describe('ids', () => {
  it('builds readable Arabic slugs', () => {
    expect(slugify('  رشفة في تِسع ثوانٍ! ')).toBe('رشفة-في-تسع-ثوان');
    expect(slugify('New Site / 2026')).toBe('new-site-2026');
    expect(slugify('!!!')).toBe('');
  });
  it('matches the reference format the security rules expect', () => {
    for (let i = 0; i < 50; i++) expect(makeRef()).toMatch(/^RM-[A-Z0-9]{6}$/);
    expect(new Set(Array.from({ length: 500 }, makeId)).size).toBe(500);
  });
});
