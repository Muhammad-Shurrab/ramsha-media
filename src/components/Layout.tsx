import { WhatsappLogoIcon } from '@phosphor-icons/react';
import { motion } from 'motion/react';
import { Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import { isDemo } from '@/data/config';
import { useContact, useSite } from '@/data/SiteProvider';
import { useEntered } from '@/lib/intro';
import { scrollToElement, scrollToTop, startSmoothScroll } from '@/lib/scroll';
import { whatsappLink } from '@/lib/whatsapp';
import { Footer } from './Footer';
import { Header } from './Header';
import { LogoMark, LogoWord } from './Logo';

function FloatingWhatsapp() {
  const { settings } = useSite();
  const { whatsapp, number } = useContact();
  const entered = useEntered();
  const { pathname } = useLocation();
  if (!whatsapp || pathname === '/order') return null;
  return (
    <motion.a
      href={whatsappLink(number, `مرحباً ${settings.brandName}، عندي سؤال عن خدماتكم.`)}
      target="_blank"
      rel="noreferrer"
      aria-label="راسلنا على الواتساب"
      className="btn btn-whatsapp fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-5 z-30 size-14 min-h-0 rounded-full p-0 shadow-lift"
      initial={{ opacity: 0, y: 24 }}
      animate={entered ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.5, delay: 1.2, ease: [0.23, 1, 0.32, 1] }}
    >
      <WhatsappLogoIcon size={30} weight="fill" aria-hidden="true" />
    </motion.a>
  );
}

function Maintenance() {
  const { settings } = useSite();
  return (
    <main className="wrap grid min-h-dvh place-content-center justify-items-center gap-6 text-center">
      <span className="flex items-center gap-3"><LogoMark className="size-14" /><LogoWord className="h-11 w-auto" /></span>
      <h1 className="h-section">{settings.maintenanceText}</h1>
    </main>
  );
}

export function Layout() {
  const { settings, ready } = useSite();
  const { pathname, hash } = useLocation();
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);

  useEffect(() => startSmoothScroll(), []);

  useEffect(() => {
    if (hash) {
      // The target may belong to a page that is still loading.
      const id = decodeURIComponent(hash.slice(1));
      let tries = 0;
      const timer = setInterval(() => {
        const el = document.getElementById(id);
        if (el) scrollToElement(el);
        if (el || ++tries > 20) clearInterval(timer);
      }, 60);
      first.current = false;
      return () => clearInterval(timer);
    }
    scrollToTop();
    // After a route change, screen readers and the keyboard start from the new page.
    if (!first.current) main.current?.focus({ preventScroll: true });
    first.current = false;
  }, [pathname, hash]);

  if (ready && settings.maintenance) return <Maintenance />;

  return (
    <>
      <a href="#main" className="btn btn-primary fixed top-2 right-4 z-50 -translate-y-24 focus:translate-y-0" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>انتقل إلى المحتوى</a>
      <Header />
      <motion.main
        key={pathname}
        ref={main}
        id="main"
        tabIndex={-1}
        className="min-h-[70dvh] outline-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <Suspense fallback={<div className="min-h-dvh" role="status" aria-label="جاري التحميل" />}>
          <Outlet />
        </Suspense>
      </motion.main>
      <Footer />
      <aside aria-label="تواصل سريع">
        <FloatingWhatsapp />
        {isDemo && (
          <p className="fixed right-5 bottom-5 z-30 max-w-[calc(100vw-7.5rem)] rounded-lg bg-ink px-3 py-1.5 text-[0.82rem] leading-relaxed text-white">
            نسخة تجريبية<span className="max-sm:sr-only">: الطلبات تُحفظ في هذا المتصفح فقط</span>
          </p>
        )}
      </aside>
    </>
  );
}
