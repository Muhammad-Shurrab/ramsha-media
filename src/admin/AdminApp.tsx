import { ArrowSquareOutIcon, BriefcaseIcon, ChartBarIcon, GearSixIcon, type Icon, PackageIcon, SignOutIcon, SquaresFourIcon, TrayIcon } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router';
import { LogoMark, LogoWord } from '@/components/Logo';
import { isDemo } from '@/data/config';
import type { Settings } from '@/lib/types';
import { AdminProvider, useAdmin } from './context';
import { Gate } from './Login';
import { Orders } from './Orders';
import { Overview } from './Overview';
import { Packages } from './Packages';
import { Projects } from './Projects';
import { Services } from './Services';
import { SettingsPage } from './SettingsPage';

const NAV: { to: string; label: string; Icon: Icon }[] = [
  { to: '/admin', label: 'الملخص', Icon: ChartBarIcon },
  { to: '/admin/orders', label: 'الطلبات', Icon: TrayIcon },
  { to: '/admin/packages', label: 'الباقات', Icon: PackageIcon },
  { to: '/admin/services', label: 'الخدمات', Icon: SquaresFourIcon },
  { to: '/admin/projects', label: 'الأعمال', Icon: BriefcaseIcon },
  { to: '/admin/settings', label: 'الإعدادات', Icon: GearSixIcon },
];

function Shell() {
  const { orders, backend, user } = useAdmin();
  const { pathname } = useLocation();
  // Kept here so unsaved settings survive a visit to another page of the panel.
  const [settingsDraft, setSettingsDraft] = useState<Settings | null>(null);
  const fresh = orders.filter((o) => o.status === 'new').length;
  const title = NAV.find((n) => n.to === pathname)?.label ?? 'لوحة التحكم';

  useEffect(() => { document.title = `${title} | لوحة التحكم`; }, [title]);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    if (!settingsDraft) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [settingsDraft]);

  const badge = (to: string) => {
    if (to === '/admin/orders' && fresh > 0) return <span className="num grid h-6 min-w-6 place-items-center rounded-full bg-coral px-1.5 text-[0.8rem] font-bold text-ink max-lg:absolute max-lg:-top-1 max-lg:left-1/2 max-lg:-translate-x-6 max-lg:h-5 max-lg:min-w-5 max-lg:text-[0.72rem]">{fresh}<span className="sr-only"> طلبات جديدة</span></span>;
    if (to === '/admin/settings' && settingsDraft) return <span className="size-2.5 rounded-full bg-coral max-lg:absolute max-lg:top-0.5 max-lg:left-1/2 max-lg:-translate-x-5"><span className="sr-only"> تعديلات غير محفوظة</span></span>;
    return null;
  };

  return (
    <div className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="border-line bg-white/80 max-lg:border-b lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-e">
        <div className="flex items-center justify-between gap-3 px-5 py-3 lg:px-6 lg:py-7">
          <span className="flex items-center gap-2.5"><LogoMark className="size-9" /><LogoWord className="h-6 w-auto" /></span>
          <span className="flex gap-1 lg:hidden">
            <a href="/" target="_blank" rel="noreferrer" aria-label="افتح الموقع" className="grid size-11 place-items-center rounded-xl hover:bg-mist"><ArrowSquareOutIcon size={22} aria-hidden="true" /></a>
            <button type="button" onClick={() => void backend.signOut()} aria-label="اخرج" className="grid size-11 place-items-center rounded-xl hover:bg-mist"><SignOutIcon size={22} aria-hidden="true" /></button>
          </span>
        </div>
        <nav aria-label="لوحة التحكم" className="max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-40 max-lg:border-t max-lg:border-line max-lg:bg-white max-lg:pb-[env(safe-area-inset-bottom)] lg:flex-1 lg:px-3">
          <ul className="grid gap-1 max-lg:grid-cols-6 max-lg:px-1 max-lg:py-1.5">
            {NAV.map(({ to, label, Icon: I }) => (
              <li key={to}>
                <NavLink to={to} end className="group/nav relative flex min-h-12 items-center gap-3 rounded-xl px-3.5 font-semibold text-ink-2 transition-colors hover:bg-mist hover:text-ink aria-[current=page]:bg-ink aria-[current=page]:text-white max-lg:flex-col max-lg:justify-center max-lg:gap-0.5 max-lg:px-0 max-lg:py-1 max-lg:text-[0.74rem] max-lg:leading-snug">
                  <I size={22} aria-hidden="true" />{label}<span className="lg:ms-auto max-lg:contents">{badge(to)}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden border-t border-line p-3 lg:block">
          {isDemo && <p className="mb-2 rounded-xl bg-[#fff0dc] px-3.5 py-2.5 text-[0.9rem] leading-relaxed">نسخة تجريبية: التعديلات تُحفظ في هذا المتصفح فقط.</p>}
          <a href="/" target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-3 rounded-xl px-3.5 font-semibold text-ink-2 transition-colors hover:bg-mist hover:text-ink"><ArrowSquareOutIcon size={22} aria-hidden="true" />افتح الموقع</a>
          <button type="button" onClick={() => void backend.signOut()} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3.5 font-semibold text-ink-2 transition-colors hover:bg-mist hover:text-ink"><SignOutIcon size={22} aria-hidden="true" />اخرج</button>
          <p className="truncate px-3.5 pt-1 text-[0.85rem] text-ink-3">{user.email}</p>
        </div>
      </aside>
      <main className="mx-auto w-full max-w-[72rem] px-4 pt-7 pb-32 sm:px-8 lg:px-10 lg:pt-10 lg:pb-16">
        <Routes>
          <Route index element={<Overview />} />
          <Route path="orders" element={<Orders />} />
          <Route path="packages" element={<Packages />} />
          <Route path="services" element={<Services />} />
          <Route path="projects" element={<Projects />} />
          <Route path="settings" element={<SettingsPage draft={settingsDraft} setDraft={setSettingsDraft} />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function AdminApp() {
  return <AdminProvider gate={Gate}><Shell /></AdminProvider>;
}
