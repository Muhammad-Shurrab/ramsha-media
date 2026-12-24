import { ActionLink } from '@/components/ActionLink';
import { PackageGrid } from '@/components/PackageCard';
import { Reveal } from '@/components/Reveal';
import { Closing, Faq, PageIntro } from '@/components/sections';
import { useSite } from '@/data/SiteProvider';
import { usePageMeta } from '@/lib/meta';

export default function Packages() {
  usePageMeta('الباقات', 'باقات تجمع المونتاج والتصميم والمواقع والترويج بسعر أقل من شراء كل خدمة وحدها.');
  const { services } = useSite();
  return (
    <>
      <PageIntro title="باقة واحدة بدل خمسة طلبات" text="اختر الباقة الأقرب لمرحلتك. كل مربع ملوّن في الشريط قطعة محتوى تستلمها، ولون المربع يدل على نوعها." />
      <div className="wrap">
        <h2 className="sr-only">الباقات والأسعار</h2>
        <Reveal><PackageGrid /></Reveal>
        <Reveal className="mt-8 flex flex-wrap items-center justify-between gap-5 rounded-[1.75rem] bg-white/75 p-7 ring-1 ring-line sm:p-9">
          <div>
            <h2 className="h-card">لم تجد ما يناسبك؟</h2>
            <p className="mt-1 max-w-[56ch] text-ink-2">حدد الخدمات والكميات بنفسك من {services.length > 1 ? 'الاستبيان' : 'صفحة الطلب'}، ويظهر لك السعر مباشرة.</p>
          </div>
          <ActionLink to="/order?mode=services" tone="quiet">اجمع خدماتك</ActionLink>
        </Reveal>
      </div>
      <Faq />
      <Closing />
    </>
  );
}
