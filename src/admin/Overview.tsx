import { ArrowLeftIcon, CheckCircleIcon, CircleIcon } from '@phosphor-icons/react';
import { Link } from 'react-router';
import { isDemo } from '@/data/config';
import { formatPrice } from '@/lib/pricing';
import { PLACEHOLDER_EMAIL, seedContent, SOCIAL_HOME } from '@/lib/seed';
import type { SocialKey } from '@/lib/types';
import { useAdmin } from './context';
import { OrderRow } from './Orders';
import { demand, orderMoney } from './orderTools';
import { AdminTitle, Panel } from './ui';

function Checklist() {
  const { content: { settings, projects } } = useAdmin();
  const steps = [
    { done: settings.whatsapp !== '', text: 'أضف رقم الواتساب', to: '/admin/settings?tab=contact' },
    { done: settings.email !== '' && settings.email !== PLACEHOLDER_EMAIL, text: 'أضف بريد الوكالة', to: '/admin/settings?tab=contact' },
    { done: (Object.entries(settings.socials) as [SocialKey, string][]).some(([key, url]) => url && url !== SOCIAL_HOME[key]), text: 'أضف روابط حساباتك', to: '/admin/settings?tab=contact' },
    { done: projects.some((p) => p.active && !p.sample), text: 'أضف أول عمل حقيقي مع أرقامه', to: '/admin/projects' },
    { done: projects.every((p) => !p.sample || !p.active), text: 'أخفِ الأعمال النموذجية أو احذفها', to: '/admin/projects' },
    { done: !isDemo, text: 'اربط الموقع بـ Firebase (الخطوات في ملف README)', to: '' },
  ];
  const left = steps.filter((s) => !s.done).length;
  if (!left) return null;
  return (
    <Panel title="قبل أن تنشر الموقع" text={`أنجزت ${steps.length - left} من ${steps.length} خطوات.`}>
      <ul className="grid gap-1 sm:grid-cols-2">
        {steps.map(({ done, text, to }) => {
          const row = <>{done ? <CheckCircleIcon size={24} weight="fill" className="flex-none text-good" aria-label="تم" /> : <CircleIcon size={24} className="flex-none text-ink-3" aria-label="باقٍ" />}<span className={done ? 'text-ink-3 line-through' : 'font-semibold'}>{text}</span></>;
          return <li key={text}>{to && !done ? <Link to={to} className="flex min-h-12 items-center gap-3 rounded-xl px-3 transition-colors hover:bg-mist">{row}</Link> : <span className="flex min-h-12 items-center gap-3 px-3">{row}</span>}</li>;
        })}
      </ul>
    </Panel>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return <div className="rounded-3xl bg-white p-5 ring-1 ring-line sm:p-6"><dt className="text-ink-2">{label}</dt><dd className="num mt-1 text-[1.9rem] leading-tight font-extrabold sm:text-4xl"><span dir="ltr">{value}</span></dd>{note && <dd className="mt-1 text-[0.92rem] text-ink-2">{note}</dd>}</div>;
}

export function Overview() {
  const { content, orders, ordersError, backend, run } = useAdmin();
  const { settings } = content;
  const money = (n: number) => formatPrice(n, settings);
  const mine = orders.filter((o) => o.currency === settings.currencySymbol).map(orderMoney);
  const collected = mine.reduce((sum, m) => sum + m.collected, 0);
  const due = mine.reduce((sum, m) => sum + m.due, 0);
  const wanted = demand(orders).slice(0, 6);
  const count = (...states: string[]) => orders.filter((o) => states.includes(o.status)).length;

  return (
    <>
      <AdminTitle title="ملخص اليوم" text="الطلبات والمبالغ وما يحتاج انتباهك." />
      <div className="grid gap-6">
        {!content.seeded && (
          <Panel title="قاعدة البيانات فارغة" text="ما تراه الآن محتوى أولي لم يُحفظ بعد. احفظه في Firebase لتبدأ التعديل عليه.">
            <button type="button" className="btn btn-primary justify-self-start" onClick={() => void run(() => backend.seed(seedContent), 'حُفظ المحتوى الأولي')}>احفظ المحتوى الأولي</button>
          </Panel>
        )}
        <Checklist />
        {ordersError && <p role="alert" className="rounded-2xl bg-[#fdecea] px-5 py-4 font-semibold text-danger">توقف تحديث الطلبات. تأكد من الإنترنت ومن قواعد Firestore ثم حدّث الصفحة.</p>}
        <dl className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <Stat label="طلبات جديدة" value={String(count('new'))} note="تنتظر أول رد" />
          <Stat label="قيد المتابعة" value={String(count('contacted', 'in_progress'))} note="تواصل أو تنفيذ" />
          <Stat label="محصّل" value={money(collected)} note="دفعات استلمتها" />
          <Stat label="متبقٍ على العملاء" value={money(due)} note="من الطلبات غير الملغاة" />
        </dl>
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <Panel title="آخر الطلبات">
            {orders.length ? (
              <>
                <ul className="-mx-2 grid">{orders.slice(0, 5).map((order) => <li key={order.id}><OrderRow order={order} compact /></li>)}</ul>
                <Link to="/admin/orders" className="btn btn-quiet btn-sm justify-self-start">كل الطلبات<ArrowLeftIcon size={16} weight="bold" className="icon-go" aria-hidden="true" /></Link>
              </>
            ) : <p className="text-ink-2">لم يصلك أي طلب بعد. عندما يرسل عميل الاستبيان يظهر طلبه هنا فوراً.</p>}
          </Panel>
          <Panel title="الأكثر طلباً">
            {wanted.length ? (
              <ul className="grid gap-4">
                {wanted.map(({ name, count: n }) => (
                  <li key={name}>
                    <span className="flex justify-between gap-3"><span>{name}</span><span className="num font-bold">{n}</span></span>
                    <span className="mt-1.5 block h-2.5 rounded-full bg-mist" aria-hidden="true"><span className="block h-full rounded-full bg-[#12998e]" style={{ width: `${(n / wanted[0].count) * 100}%` }} /></span>
                  </li>
                ))}
              </ul>
            ) : <p className="text-ink-2">يظهر هنا ترتيب الباقات والخدمات حسب عدد مرات طلبها.</p>}
          </Panel>
        </div>
      </div>
    </>
  );
}
