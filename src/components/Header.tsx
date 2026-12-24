import { ListIcon, XIcon } from '@phosphor-icons/react';
import { motion, useScroll, useSpring } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { useSite } from '@/data/SiteProvider';
import { lockScroll } from '@/lib/scroll';
import { safeUrl } from '@/lib/validation';
import { ActionLink, WhatsappButton } from './ActionLink';
import { Logo } from './Logo';

export const NAV = [
  { to: '/', label: 'الرئيسية' },
  { to: '/services', label: 'الخدمات' },
  { to: '/work', label: 'أعمالنا' },
  { to: '/packages', label: 'الباقات' },
  { to: '/about', label: 'من نحن' },
];

function Announcement() {
  const { settings } = useSite();
  if (!settings.announcementOn || !settings.announcementText) return null;
  const link = settings.announcementLink.trim();
  const body = <span className="font-semibold">{settings.announcementText}</span>;
  return (
    <div className="bg-coral text-center text-[0.95rem] text-ink">
      <div className="wrap py-1.5">
        {link.startsWith('/') ? <Link className="link" to={link}>{body}</Link>
          : safeUrl(link) ? <a className="link" href={safeUrl(link)} target="_blank" rel="noreferrer">{body}</a>
          : body}
      </div>
    </div>
  );
}

export function Header() {
  const menu = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [raised, setRaised] = useState(false);
  const { pathname, search } = useLocation();
  const { scrollYProgress } = useScroll();
  const playhead = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setRaised(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => menu.current?.close(), [pathname, search]);

  // The menu only exists below the desktop breakpoint.
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 64rem)');
    const close = () => wide.matches && menu.current?.close();
    wide.addEventListener('change', close);
    return () => wide.removeEventListener('change', close);
  }, []);

  const show = () => {
    menu.current?.showModal();
    setOpen(true);
    lockScroll(true);
  };

  return (
    <>
      <Announcement />
      <header className={`sticky top-0 z-40 transition-[background-color,box-shadow] duration-300 ${raised ? 'bg-paper/92 shadow-[0_1px_0_var(--color-line)] backdrop-blur-md' : ''}`}>
        <div className="wrap flex h-[4.75rem] items-center justify-between gap-4">
          <Link to="/" className="group rounded-lg py-2" aria-label="رمشة ميديا، الصفحة الرئيسية">
            <Logo />
          </Link>
          <nav aria-label="التنقل الرئيسي" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV.map(({ to, label }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={to === '/'}
                    className="group/nav relative block rounded-lg px-4 py-2.5 font-medium text-ink-2 transition-colors duration-200 hover:text-ink aria-[current=page]:text-ink"
                  >
                    {label}
                    <span className="absolute inset-x-4 bottom-1.5 h-[3px] origin-right scale-x-0 rounded-full bg-coral transition-transform duration-300 ease-out group-hover/nav:scale-x-100 group-aria-[current=page]/nav:scale-x-100" />
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/order" className="btn btn-primary btn-sm whitespace-nowrap max-[22rem]:px-3">اطلب خدمتك</Link>
            <button type="button" onClick={show} aria-expanded={open} aria-haspopup="dialog" aria-label="افتح القائمة" className="grid size-11 flex-none place-items-center rounded-xl transition-colors hover:bg-mist lg:hidden">
              <ListIcon size={26} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </div>
        <motion.div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] origin-right bg-coral" style={{ scaleX: playhead }} />
      </header>

      <dialog
        ref={menu}
        aria-label="قائمة الموقع"
        onClose={() => {
          setOpen(false);
          lockScroll(false);
        }}
        className="menu-panel fixed inset-0 m-0 h-dvh w-full overflow-y-auto bg-paper text-ink"
      >
        <div className="wrap flex min-h-full flex-col pb-10">
          <div className="flex h-[4.75rem] items-center justify-between">
            <Logo />
            <button type="button" onClick={() => menu.current?.close()} aria-label="أغلق القائمة" className="grid size-11 place-items-center rounded-xl transition-colors hover:bg-mist">
              <XIcon size={24} weight="bold" aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="القائمة" className="my-auto py-8">
            <ul>
              {NAV.map(({ to, label }) => (
                <li key={to} className="border-b border-line last:border-0">
                  <NavLink to={to} end={to === '/'} onClick={() => menu.current?.close()} className="block py-3.5 font-display text-[1.75rem] font-bold transition-[padding,color] duration-300 ease-out hover:ps-3 aria-[current=page]:text-[#c2371a]">
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="grid gap-3">
            <ActionLink to="/order">اطلب خدمتك</ActionLink>
            <WhatsappButton>أجب على الواتساب</WhatsappButton>
          </div>
        </div>
      </dialog>
    </>
  );
}
