import { CopySimpleIcon, PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { AreaField, SelectField, TextField } from '@/components/fields';
import { PackageCard } from '@/components/PackageCard';
import { formatPrice, offerIsLive, packagePrice, separatePrice, toDay } from '@/lib/pricing';
import type { Package } from '@/lib/types';
import { makeId } from '@/lib/validation';
import { useAdmin } from './context';
import { AdminTitle, Empty, LinesField, MoveButtons, moved, NumberField, Panel, Rows, Sheet, Switch, useEditor } from './ui';

export function Packages() {
  const { content, backend, run, confirm } = useAdmin();
  const { packages, services, settings } = content;
  const { draft, set, ...editor } = useEditor<Package>();
  const money = (n: number) => formatPrice(n, settings);

  const add = () => editor.edit({
    id: makeId(), name: '', tagline: '', price: 0, items: services[0] ? [{ serviceId: services[0].id, qty: 1, label: services[0].name }] : [],
    extras: [], featured: false, offer: { enabled: false, price: 0, label: '', endsAt: '' }, active: true, order: packages.length + 1,
  });
  const copy = (pkg: Package) => editor.edit({ ...pkg, id: makeId(), name: `${pkg.name} (نسخة)`, active: false, featured: false, order: packages.length + 1 });
  const remove = async (pkg: Package) => {
    if (await confirm({ title: `حذف باقة ${pkg.name}؟`, text: 'ستختفي من الموقع ولا يمكن استرجاعها. إذا أردت إيقافها مؤقتاً فأخفِها بدل حذفها.', action: 'احذف الباقة' })) {
      await run(() => backend.removeItem('packages', pkg.id), 'حُذفت الباقة');
    }
  };
  const move = (from: number, to: number) => run(() => Promise.all(moved(packages, from, to).map((p) => backend.saveItem('packages', p))), 'تغيّر الترتيب');
  const check = () => {
    if (!draft) return '';
    if (!draft.name.trim()) return 'اكتب اسم الباقة.';
    if (!draft.items.length) return 'أضف خدمة واحدة على الأقل.';
    if (draft.price <= 0) return 'اكتب سعر الباقة.';
    if (draft.offer.enabled && draft.offer.price <= 0) return 'اكتب سعر العرض.';
    if (draft.offer.enabled && draft.offer.price >= draft.price) return 'سعر العرض يجب أن يكون أقل من سعر الباقة.';
    if (draft.offer.enabled && draft.offer.endsAt && draft.offer.endsAt < toDay(new Date())) return 'تاريخ انتهاء العرض مضى. اختر تاريخاً قادماً.';
    return '';
  };
  const save = async () => {
    if (!draft) return false;
    const clean = {
      ...draft, name: draft.name.trim(), tagline: draft.tagline.trim(),
      items: draft.items.map((i) => ({ ...i, qty: Math.max(1, Math.round(i.qty)), label: i.label.trim() || (services.find((s) => s.id === i.serviceId)?.name ?? '') })),
    };
    return run(() => backend.saveItem('packages', clean), 'حُفظت الباقة');
  };
  const separate = draft ? separatePrice(draft, services) : 0;

  return (
    <>
      <AdminTitle title="الباقات" text="أضف باقة، غيّر سعرها أو اعمل عليها عرضاً. التغيير يظهر في الموقع بعد الحفظ.">
        <button type="button" className="btn btn-primary btn-sm" onClick={add}><PlusIcon size={18} weight="bold" aria-hidden="true" />باقة جديدة</button>
      </AdminTitle>
      {packages.length === 0 ? <Empty title="لا توجد باقات" text="الباقة تجمع أكثر من خدمة بسعر أقل من طلبها منفصلة." /> : (
        <ul className="grid gap-3">
          {packages.map((pkg, i) => {
            const live = offerIsLive(pkg.offer, pkg.price);
            return (
              <li key={pkg.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-3xl bg-white p-4 ring-1 ring-line sm:px-6">
                <div className="min-w-0 flex-1 basis-60">
                  <p className="flex flex-wrap items-center gap-2"><b className="font-display text-lg">{pkg.name}</b>{pkg.featured && <span className="tag">مرشّحة</span>}{!pkg.active && <span className="tag">مخفية</span>}{live && <span className="rounded-lg bg-coral px-2.5 py-0.5 text-[0.88rem] font-semibold">عرض فعّال</span>}</p>
                  <p className="text-[0.975rem] text-ink-2">{pkg.items.map((item) => (item.qty > 1 ? `${item.label} ×${item.qty}` : item.label)).join('، ')}</p>
                </div>
                <p className="num flex items-baseline gap-2 text-2xl font-extrabold" dir="ltr">{money(packagePrice(pkg))}{live && <s className="text-base font-medium text-ink-3">{money(pkg.price)}</s>}</p>
                <div className="flex items-center gap-1.5">
                  <MoveButtons index={i} count={packages.length} name={pkg.name} onMove={(to) => void move(i, to)} />
                  <button type="button" className="btn btn-quiet btn-sm" onClick={() => editor.edit(pkg)}><PencilSimpleIcon size={18} aria-hidden="true" />عدّل<span className="sr-only"> باقة {pkg.name}</span></button>
                  <button type="button" className="grid size-11 place-items-center rounded-xl transition-colors hover:bg-mist" aria-label={`انسخ باقة ${pkg.name}`} onClick={() => copy(pkg)}><CopySimpleIcon size={20} aria-hidden="true" /></button>
                  <button type="button" className="grid size-11 place-items-center rounded-xl text-danger transition-colors hover:bg-[#fdecea]" aria-label={`احذف باقة ${pkg.name}`} onClick={() => void remove(pkg)}><TrashIcon size={20} aria-hidden="true" /></button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Sheet title={draft?.name ? `باقة ${draft.name}` : 'باقة جديدة'} open={editor.open} dirty={editor.dirty} onClose={editor.close} check={check} onSave={save}>
        {draft && (
          <div key={editor.session} className="grid gap-6">
            <Panel>
              <TextField id="p-name" label="اسم الباقة" maxLength={40} value={draft.name} onChange={(e) => set({ name: e.target.value })} />
              <AreaField id="p-tag" label="لمن هذه الباقة؟" hint="جملة تساعد العميل أن يعرف إن كانت تناسبه" rows={2} maxLength={160} value={draft.tagline} onChange={(e) => set({ tagline: e.target.value })} />
              <NumberField label={`السعر (${settings.currencySymbol})`} value={draft.price} onChange={(price) => set({ price })} hint={separate > 0 ? `نفس الخدمات منفصلة ${money(separate)}${draft.price > 0 && separate > draft.price ? `، يوفّر العميل ${money(separate - draft.price)}` : '. اجعل سعر الباقة أقل حتى يستفيد العميل'}` : undefined} />
            </Panel>
            <Panel title="العرض" text="خصم مؤقت يظهر على الباقة، ويرجع السعر الأصلي تلقائياً بعد تاريخ الانتهاء.">
              <Switch label="فعّل العرض" checked={draft.offer.enabled} onChange={(enabled) => set({ offer: { ...draft.offer, enabled } })} />
              {draft.offer.enabled && (
                <>
                  <NumberField label={`سعر العرض (${settings.currencySymbol})`} value={draft.offer.price} onChange={(price) => set({ offer: { ...draft.offer, price } })} />
                  <TextField id="p-offer" label="عنوان العرض" maxLength={30} placeholder="عرض خاص" value={draft.offer.label} onChange={(e) => set({ offer: { ...draft.offer, label: e.target.value } })} />
                  <TextField id="p-ends" label="آخر يوم في العرض" hint="اتركه فارغاً ليبقى العرض حتى توقفه بنفسك" type="date" min={toDay(new Date())} value={draft.offer.endsAt} onChange={(e) => set({ offer: { ...draft.offer, endsAt: e.target.value } })} />
                </>
              )}
            </Panel>
            <Panel>
              <Rows
                label="الخدمات داخل الباقة" items={draft.items} add="أضف خدمة" onChange={(items) => set({ items })}
                make={() => ({ serviceId: services[0]?.id ?? '', qty: 1, label: services[0]?.name ?? '' })}
                render={(item, patch, i) => (
                  <>
                    <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_8rem]">
                      <SelectField id={`p-s-${i}`} label="الخدمة" value={item.serviceId} onChange={(e) => {
                        const next = services.find((s) => s.id === e.target.value);
                        const untouched = !item.label || services.some((s) => s.name === item.label);
                        patch({ serviceId: e.target.value, ...(untouched && next ? { label: next.name } : {}) });
                      }}>{services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</SelectField>
                      <NumberField label="الكمية" min={1} max={999} value={item.qty} onChange={(qty) => patch({ qty })} />
                    </div>
                    <TextField id={`p-l-${i}`} label="كيف تظهر في الباقة" maxLength={60} value={item.label} onChange={(e) => patch({ label: e.target.value })} />
                  </>
                )}
              />
              <LinesField label="إضافات بدون كمية" value={draft.extras} onChange={(extras) => set({ extras })} />
            </Panel>
            <Panel>
              <Switch label="تظهر في الموقع" checked={draft.active} onChange={(active) => set({ active })} />
              <Switch label="نرشحها للعميل" hint="تظهر بإطار مميز" checked={draft.featured} onChange={(featured) => set({ featured })} />
            </Panel>
            <Panel title="معاينة"><div inert><PackageCard pkg={draft} /></div></Panel>
          </div>
        )}
      </Sheet>
    </>
  );
}
