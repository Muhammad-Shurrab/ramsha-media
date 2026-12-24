import { EnvelopeSimpleIcon, MapPinIcon, PhoneIcon, WhatsappLogoIcon } from '@phosphor-icons/react';
import { Link } from 'react-router';
import { useContact, useSite } from '@/data/SiteProvider';
import { safeUrl } from '@/lib/validation';
import { whatsappLink } from '@/lib/whatsapp';
import { NAV } from './Header';
import { SOCIALS } from './icons';
import { LogoMark, LogoWord } from './Logo';

export function SocialLinks({ className = '' }: { className?: string }) {
  const { socials } = useContact();
  if (!socials.length) return null;
  return (
    <ul className={`flex flex-wrap gap-2.5 ${className}`} aria-label="حساباتنا على مواقع التواصل">
      {socials.map(([key, url]) => {
        const { label, Icon } = SOCIALS[key];
        const href = safeUrl(url);
        return href ? (
          <li key={key}>
            <a href={href} target="_blank" rel="noreferrer" aria-label={label} title={label} className="btn btn-quiet size-12 min-h-0 p-0">
              <Icon size={23} aria-hidden="true" />
            </a>
          </li>
        ) : null;
      })}
    </ul>
  );
}

export function Footer() {
  const { settings, services } = useSite();
  const { email, whatsapp, number } = useContact();
  const contact = 'flex min-h-11 items-center gap-2.5';
  return (
    <footer className="relative overflow-clip border-t border-line bg-gradient-to-b from-white/70 to-[#e2f3f1]">
      <div className="wrap grid gap-x-8 gap-y-12 pt-16 pb-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
        <div>
          <span className="flex items-center gap-2.5"><LogoMark className="size-10" /><LogoWord className="h-8 w-auto" /></span>
          <p className="mt-5 max-w-[34ch] text-ink-2">وكالة محتوى رقمي: مونتاج، بوستات، كاروسيل، ترويج، وبناء مواقع إلكترونية.</p>
          <SocialLinks className="mt-6" />
        </div>
        <nav aria-label="روابط الموقع">
          <h2 className="text-lg">الموقع</h2>
          <ul className="mt-3">
            {[...NAV, { to: '/order', label: 'اطلب خدمتك' }].map(({ to, label }) => (
              <li key={to}><Link className="flex min-h-11 items-center text-ink-2 hover:text-ink" to={to}><span className="footer-link">{label}</span></Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="روابط الخدمات">
          <h2 className="text-lg">الخدمات</h2>
          <ul className="mt-3">
            {services.map((s) => (
              <li key={s.id}><Link className="flex min-h-11 items-center text-ink-2 hover:text-ink" to={`/services#${s.id}`}><span className="footer-link">{s.name}</span></Link></li>
            ))}
          </ul>
        </nav>
        <address className="not-italic">
          <h2 className="text-lg">تواصل معنا</h2>
          <ul className="mt-3 text-ink-2">
            {email && (
              <li><a className={`${contact} hover:text-ink`} href={`mailto:${email}`}><EnvelopeSimpleIcon size={20} aria-hidden="true" /><span className="footer-link break-all" dir="ltr">{email}</span></a></li>
            )}
            {whatsapp && (
              <li><a className={`${contact} hover:text-ink`} href={whatsappLink(number, `مرحباً ${settings.brandName}، عندي سؤال.`)} target="_blank" rel="noreferrer"><WhatsappLogoIcon size={20} aria-hidden="true" /><span className="footer-link">راسلنا على الواتساب</span></a></li>
            )}
            {settings.phone && (
              <li><a className={`${contact} hover:text-ink`} href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}><PhoneIcon size={20} aria-hidden="true" /><span className="footer-link" dir="ltr">{settings.phone}</span></a></li>
            )}
            {settings.location && <li className={contact}><MapPinIcon size={20} aria-hidden="true" />{settings.location}</li>}
            {settings.hours && <li className={contact}>{settings.hours}</li>}
          </ul>
        </address>
      </div>
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-line py-5 text-[0.95rem] text-ink-2">
        <p>© <span className="num">{new Date().getFullYear()}</span> {settings.brandName}. كل الحقوق محفوظة.</p>
        <Link to="/admin" className="flex min-h-11 items-center hover:text-ink"><span className="footer-link">دخول الإدارة</span></Link>
      </div>
    </footer>
  );
}
