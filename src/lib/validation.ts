const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

export function latinDigits(value: string): string {
  return value.replace(/[٠-٩۰-۹]/g, (c) => {
    const i = ARABIC_DIGITS.indexOf(c);
    return String(i >= 0 ? i : PERSIAN_DIGITS.indexOf(c));
  });
}

/** Digits only, international format without + or 00. */
export function normalizePhone(value: string): string {
  return latinDigits(value).replace(/\D/g, '').replace(/^00/, '');
}

export function phoneError(value: string): string {
  if (!value.trim()) return 'اكتب رقم الواتساب حتى نتواصل معك.';
  const raw = latinDigits(value).trim();
  if (/[^\d\s()+.-]/.test(raw)) return 'الرقم يحتوي على رموز غير صحيحة.';
  if (/^0(?!0)/.test(raw.replace(/\D/g, ''))) return 'ابدأ الرقم بمقدمة الدولة، مثل 970 أو 962 أو 966.';
  const digits = normalizePhone(value);
  if (digits.length < 8 || digits.length > 15) return 'الرقم غير مكتمل. اكتبه مع مقدمة الدولة.';
  return '';
}

export function emailError(value: string): string {
  const v = value.trim();
  if (!v) return '';
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'صيغة البريد غير صحيحة. مثال: name@mail.com';
}

/** Only http(s) links are ever rendered, so stored text can't become a script URL. */
export function safeUrl(value: string): string {
  const v = value.trim();
  if (!v) return '';
  try {
    const url = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    return /^https?:$/.test(url.protocol) && url.hostname.includes('.') ? url.href : '';
  } catch {
    return '';
  }
}

export function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u0652]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const REF_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function randomText(chars: string, length: number): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(length)), (b) => chars[b % chars.length]).join('');
}

export const makeRef = (): string => `RM-${randomText(REF_CHARS, 6)}`;
export const makeId = (): string => randomText('abcdefghijklmnopqrstuvwxyz234567', 14);
