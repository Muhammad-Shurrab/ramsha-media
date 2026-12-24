import { DownloadSimpleIcon, EnvelopeSimpleIcon, MagnifyingGlassIcon, TrashIcon, WhatsappLogoIcon } from '@phosphor-icons/react';
import { type ReactNode, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { AreaField, SelectField } from '@/components/fields';
import { formatPrice, splitPayment, toDay } from '@/lib/pricing';
import type { Order, OrderStatus, PaymentStatus } from '@/lib/types';
import { latinDigits } from '@/lib/validation';
import { whatsappLink } from '@/lib/whatsapp';
import { useAdmin } from './context';
import { download, formatDate, formatDateTime, listPrice, ordersCsv, orderTitle, orderValue, PAYMENT_LABEL, STATUS_LABEL } from './orderTools';
import { AdminTitle, Empty, NumberField, Sheet, useEditor } from './ui';

const STATUSES = Object.keys(STATUS_LABEL) as OrderStatus[];
const PAYMENTS = Object.keys(PAYMENT_LABEL) as PaymentStatus[];
const STATUS_TONE: Record<OrderStatus, string> = {
  new: 'bg-coral text-ink', contacted: 'bg-[#fdf1da] text-[#7a4e00]', in_progress: 'bg-[#e3f0fb] text-[#17517f]',
  delivered: 'bg-[#dff4f1] text-[#0a5f58]', cancelled: 'bg-mist text-ink-2',
};

export function StatusTag({ status }: { status: OrderStatus }) {
  return <span className={`rounded-lg px-2.5 py-0.5 text-[0.88rem] font-semibold whitespace-nowrap ${STATUS_TONE[status]}`}>{STATUS_LABEL[status]}</span>;
}

function useMoney() {
  const { content: { settings } } = useAdmin();
  return (amount: number, order: Order) => formatPrice(amount, { currencySymbol: order.currency, currencyAfter: settings.currencyAfter });
}

export function OrderRow({ order, compact = false }: { order: Order; compact?: boolean }) {
  const money = useMoney();
  const value = orderValue(order);
  return (
    <Link to={`/admin/orders?o=${order.id}`} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 rounded-2xl px-3 py-3 transition-colors hover:bg-mist ${compact ? '' : 'sm:px-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1.5fr)_6.5rem_8rem]'}`}>
      <span className="min-w-0"><span className="block truncate font-bold">{order.name}</span><span className="block truncate text-[0.95rem] text-ink-2">{order.business}</span></span>
      <span className={`min-w-0 ${compact ? 'hidden' : 'max-lg:order-3'}`}><span className="block truncate">{orderTitle(order)}</span><span className="block text-[0.9rem] text-ink-3">{formatDate(order.createdAt)}</span></span>
      <span className={`num font-bold ${compact ? 'hidden' : 'max-lg:order-4 max-lg:text-left'}`} dir="ltr">{value ? money(value, order) : ''}</span>
      <span className="grid justify-items-end gap-1"><StatusTag status={order.status} />{!compact && order.payment !== 'unpaid' && <span className="text-[0.85rem] text-good">{PAYMENT_LABEL[order.payment]}</span>}</span>
    </Link>
  );
}

function Facts({ rows }: { rows: [string, ReactNode][] }) {
  const shown = rows.filter(([, value]) => value);
  if (!shown.length) return null;
  return <dl className="grid gap-4">{shown.map(([label, value], i) => <div key={`${label}-${i}`}><dt className="text-[0.95rem] text-ink-2">{label}</dt><dd className="font-medium break-words whitespace-pre-wrap">{value}</dd></div>)}</dl>;
}

const Box = ({ title, children }: { title: string; children: ReactNode }) => <section className="grid gap-4 rounded-2xl bg-white p-5 ring-1 ring-line"><h3 className="text-lg">{title}</h3>{children}</section>;

function OrderDetail({ order, set }: { order: Order; set: (patch: Partial<Order>) => void }) {
  const { content } = useAdmin();
  const money = useMoney();
  const value = orderValue(order);
  const { deposit, rest } = splitPayment(value, order.depositPercent);
  const today = listPrice(order, content);
  const hello = `مرحباً ${order.name}، معك ${content.settings.brandName}. وصلنا طلبك رقم ${order.ref} (${orderTitle(order)}) ونريد أن نتأكد معك من التفاصيل.`;
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <StatusTag status={order.status} />
        <span className="text-ink-2">{formatDateTime(order.createdAt)}</span>
      </div>
      <div className="flex flex-wrap gap-3">
        <a href={whatsappLink(order.phone, hello)} target="_blank" rel="noreferrer" className="btn btn-whatsapp"><WhatsappLogoIcon size={22} weight="fill" aria-hidden="true" />راسله على الواتساب</a>
        {order.email && <a href={`mailto:${encodeURIComponent(order.email)}?subject=${encodeURIComponent(`طلبك رقم ${order.ref}`)}`} className="btn btn-quiet"><EnvelopeSimpleIcon size={22} aria-hidden="true" />أرسل بريداً</a>}
      </div>
      <Box title="متابعة الطلب">
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField id="o-status" label="الحالة" value={order.status} onChange={(e) => set({ status: e.target.value as OrderStatus })}>{STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</SelectField>
          <SelectField id="o-payment" label="الدفع" value={order.payment} onChange={(e) => set({ payment: e.target.value as PaymentStatus })}>{PAYMENTS.map((s) => <option key={s} value={s}>{PAYMENT_LABEL[s]}</option>)}</SelectField>
        </div>
        <NumberField label={`السعر المتفق عليه (${order.currency})`} hint={order.total ? `سعر الطلب من الموقع ${money(order.total, order)}. اتركه 0 لاعتماد هذا السعر.` : 'لم يظهر سعر للعميل عند الطلب.'} value={order.agreedPrice} onChange={(agreedPrice) => set({ agreedPrice })} />
        {order.total > 0 && today !== null && today !== order.total && <p className="rounded-xl bg-[#fff0dc] px-4 py-3">سعر نفس الطلب في قائمتك الآن {money(today, order)}، والعميل أرسل {money(order.total, order)}. راجع السعر معه قبل البدء.</p>}
        {value > 0 && (
          <dl className="grid grid-cols-3 gap-3 rounded-xl bg-mist p-4 text-center">
            {([['المجموع', value], [`عند البدء ${order.depositPercent}%`, deposit], ['عند الاستلام', rest]] as const).map(([label, n]) => <div key={label}><dt className="text-[0.9rem] text-ink-2">{label}</dt><dd className="num text-lg font-bold" dir="ltr">{money(n, order)}</dd></div>)}
          </dl>
        )}
        <AreaField id="o-note" label="ملاحظاتك" hint="لا يراها العميل" rows={3} maxLength={2000} value={order.adminNote} onChange={(e) => set({ adminNote: e.target.value })} />
      </Box>
      <Box title="المطلوب">
        <Facts rows={[
          ['نوع الطلب', orderTitle(order)],
          ['محتوى الباقة وقت الطلب', order.kind === 'package' ? content.packages.find((p) => p.id === order.packageId)?.items.map((i) => (i.qty > 1 ? `${i.label} ×${i.qty}` : i.label)).join('، ') : ''],
          ['موعد التسليم المطلوب', order.deadline && <span dir="ltr">{order.deadline}</span>],
          ['طريقة الدفع', order.payMethod],
        ]} />
      </Box>
      <Box title="العميل">
        <Facts rows={[['الاسم', order.name], ['الواتساب', <span key="p" dir="ltr">+{order.phone}</span>], ['البريد', order.email && <span dir="ltr">{order.email}</span>], ['المدينة', order.city], ['يفضّل التواصل عبر', order.channel]]} />
      </Box>
      <Box title="إجابات الاستبيان">
        <Facts rows={[
          ['المشروع', order.business], ['المجال', order.sector], ['الأهداف', order.goals.join('، ')], ['المنصات', order.platforms.join('، ')],
          ['الجاهز عنده', order.assets.join('، ')], ...order.answers.map(({ q, a }): [string, string] => [q, a]), ['التفاصيل', order.description], ['روابط', order.links],
        ]} />
      </Box>
    </>
  );
}

export function Orders() {
  const { orders, ordersError, backend, run, confirm, toast } = useAdmin();
  const [params, setParams] = useSearchParams();
  const [status, setStatus] = useState<OrderStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const editor = useEditor<Order>();
  const wantedId = params.get('o');

  // The open order lives in the address, so a refresh or the back button behaves as expected.
  const found = orders.find((o) => o.id === wantedId);
  const foundId = found?.id;
  useEffect(() => {
    if (found) editor.edit(found);
    else editor.close();
  }, [foundId]); // eslint-disable-line react/exhaustive-deps -- reload the draft only when another order opens
  const close = () => setParams({}, { replace: true });

  const term = useDeferredValue(latinDigits(search).trim().toLowerCase());
  const shown = useMemo(() => orders.filter((o) => (status === 'all' || o.status === status)
    && (!term || [o.ref, o.name, o.business, o.phone, o.email, orderTitle(o)].some((v) => v.toLowerCase().includes(term)))), [orders, status, term]);

  const draft = editor.draft;
  const save = async () => {
    if (!draft) return false;
    const { status: s, payment, agreedPrice, adminNote } = draft;
    return run(() => backend.updateOrder(draft.id, { status: s, payment, agreedPrice, adminNote }), 'حُفظ الطلب', false);
  };
  const remove = async () => {
    if (!draft || !(await confirm({ title: 'حذف الطلب نهائياً؟', text: `سيُحذف طلب ${draft.name} رقم ${draft.ref} مع كل بياناته ولا يمكن استرجاعه.`, action: 'احذف الطلب' }))) return;
    if (await run(() => backend.removeOrder(draft.id), 'حُذف الطلب', false)) close();
  };
  const exportCsv = () => {
    download(`orders-${toDay(new Date())}.csv`, ordersCsv(shown), 'text/csv;charset=utf-8');
    toast(`نُزّل ملف فيه ${shown.length} من الطلبات`);
  };

  return (
    <>
      <AdminTitle title="الطلبات" text="كل طلب يصل من الاستبيان يظهر هنا مباشرة.">
        {orders.length > 0 && <button type="button" className="btn btn-quiet btn-sm" onClick={exportCsv} disabled={!shown.length}><DownloadSimpleIcon size={18} aria-hidden="true" />نزّل ملف Excel</button>}
      </AdminTitle>
      {ordersError && <p role="alert" className="mb-5 rounded-2xl bg-[#fdecea] px-5 py-4 font-semibold text-danger">توقف تحديث الطلبات. تأكد من الإنترنت ثم حدّث الصفحة.</p>}
      {orders.length === 0 ? <Empty title="لا توجد طلبات بعد" text="جرّب بنفسك: افتح صفحة الطلب في الموقع وأرسل طلباً تجريبياً، وسيظهر هنا."><a href="/order" target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">افتح صفحة الطلب</a></Empty> : (
        <>
          <div className="mb-5 grid gap-4">
            <div className="relative max-w-md">
              <label htmlFor="o-search" className="sr-only">ابحث في الطلبات</label>
              <MagnifyingGlassIcon size={20} aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink-3" />
              <input id="o-search" type="search" className="field ps-12" placeholder="اسم أو رقم أو مشروع" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="صفِّ حسب الحالة">
              {(['all', ...STATUSES] as const).map((s) => (
                <button key={s} type="button" className="chip" aria-pressed={status === s} onClick={() => setStatus(s)}>
                  {s === 'all' ? 'الكل' : STATUS_LABEL[s]}<span className="num text-[0.85rem] opacity-75">{s === 'all' ? orders.length : orders.filter((o) => o.status === s).length}</span>
                </button>
              ))}
            </div>
          </div>
          {shown.length ? <ul className="grid rounded-3xl bg-white p-2 ring-1 ring-line [&>li+li]:border-t [&>li+li]:border-line">{shown.map((order) => <li key={order.id}><OrderRow order={order} /></li>)}</ul>
            : <Empty title="لا يوجد طلب مطابق" text="غيّر كلمة البحث أو اختر حالة أخرى." />}
        </>
      )}
      <Sheet title={draft ? `طلب ${draft.ref}` : 'طلب'} open={editor.open} dirty={editor.dirty} onClose={close} onSave={save}>
        {draft && <div key={editor.session} className="grid gap-6"><OrderDetail order={draft} set={editor.set} /><button type="button" className="btn btn-danger btn-sm justify-self-start" onClick={() => void remove()}><TrashIcon size={18} aria-hidden="true" />احذف الطلب</button></div>}
      </Sheet>
    </>
  );
}
