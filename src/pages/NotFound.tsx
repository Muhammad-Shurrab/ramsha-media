import { ActionLink } from '@/components/ActionLink';
import { LogoMark } from '@/components/Logo';
import { usePageMeta } from '@/lib/meta';

export default function NotFound() {
  usePageMeta('الصفحة غير موجودة');
  return (
    <section className="wrap grid min-h-[70dvh] place-content-center justify-items-center gap-6 py-16 text-center">
      <LogoMark className="eye-shut size-28" />
      <h1 className="h-section">هذه الصفحة غير موجودة</h1>
      <p className="max-w-[44ch] text-lg text-ink-2">ربما تغيّر الرابط أو كُتب بشكل خاطئ. ارجع للرئيسية أو شاهد أعمالنا.</p>
      <div className="flex flex-wrap justify-center gap-3"><ActionLink to="/">الصفحة الرئيسية</ActionLink><ActionLink to="/work" tone="quiet">أعمالنا</ActionLink></div>
    </section>
  );
}
