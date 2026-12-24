import { PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { AreaField, SelectField, TextField } from '@/components/fields';
import { KIND_ICON } from '@/components/icons';
import { KIND_LABEL, KINDS } from '@/lib/kinds';
import { formatPrice } from '@/lib/pricing';
import type { Question, Service, ServiceKind } from '@/lib/types';
import { makeId } from '@/lib/validation';
import { useAdmin } from './context';
import { AdminTitle, Empty, LinesField, MoveButtons, moved, NumberField, Panel, Rows, Sheet, Switch, useEditor } from './ui';

const TYPE_LABEL: Record<Question['type'], string> = { choice: 'اختيار واحد', multi: 'أكثر من اختيار', text: 'جواب قصير', longtext: 'جواب طويل', number: 'رقم' };
const hasOptions = (q: Question) => q.type === 'choice' || q.type === 'multi';

export function Services() {
  const { content, backend, run, confirm } = useAdmin();
  const { services, packages, settings } = content;
  const { draft, set, ...editor } = useEditor<Service>();

  const add = () => editor.edit({
    id: makeId(), kind: 'posts', name: '', short: '', description: '', includes: [], price: 0, priceFrom: false, unit: '', delivery: '', questions: [], active: true, order: services.length + 1,
  });
  const remove = async (service: Service) => {
    const used = packages.filter((p) => p.items.some((i) => i.serviceId === service.id)).map((p) => p.name);
    const text = used.length ? `هذه الخدمة موجودة في باقات: ${used.join('، ')}. احذفها من الباقات أولاً، أو أخفِ الخدمة بدل حذفها.` : 'ستختفي من الموقع ولا يمكن استرجاعها.';
    if (await confirm({ title: `حذف خدمة ${service.name}؟`, text, action: 'احذف الخدمة' })) await run(() => backend.removeItem('services', service.id), 'حُذفت الخدمة');
  };
  const move = (from: number, to: number) => run(() => Promise.all(moved(services, from, to).map((s) => backend.saveItem('services', s))), 'تغيّر الترتيب');
  const check = () => {
    if (!draft) return '';
    if (!draft.name.trim()) return 'اكتب اسم الخدمة.';
    if (draft.questions.some((q) => !q.label.trim())) return 'في سؤال بدون نص. اكتبه أو احذفه.';
    if (draft.questions.some((q) => hasOptions(q) && q.options.length < 2)) return 'سؤال الاختيار يحتاج خيارين على الأقل.';
    return '';
  };
  const save = async () => draft !== null && run(() => backend.saveItem('services', { ...draft, name: draft.name.trim(), questions: draft.questions.map((q) => ({ ...q, options: hasOptions(q) ? q.options : [] })) }), 'حُفظت الخدمة');

  return (
    <>
      <AdminTitle title="الخدمات" text="أسعار الخدمات المفردة، وما يُسأل عنه العميل عند طلب كل خدمة.">
        <button type="button" className="btn btn-primary btn-sm" onClick={add}><PlusIcon size={18} weight="bold" aria-hidden="true" />خدمة جديدة</button>
      </AdminTitle>
      {services.length === 0 ? <Empty title="لا توجد خدمات" text="أضف أول خدمة حتى يستطيع العملاء طلبها." /> : (
        <ul className="grid gap-3">
          {services.map((service, i) => {
            const Icon = KIND_ICON[service.kind];
            return (
              <li key={service.id} data-kind={service.kind} className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-3xl bg-white p-4 ring-1 ring-line sm:px-6">
                <span className="grid size-12 flex-none place-items-center rounded-xl bg-(--k-soft) text-(--k-deep)"><Icon size={26} aria-hidden="true" /></span>
                <div className="min-w-0 flex-1 basis-48"><p className="flex flex-wrap items-center gap-2"><b className="font-display text-lg">{service.name}</b>{!service.active && <span className="tag">مخفية</span>}</p><p className="text-[0.975rem] text-ink-2">{service.short}</p></div>
                <p className="text-ink-2">{service.price > 0 ? <>{service.priceFrom && 'من '}<b className="num text-2xl font-extrabold text-ink" dir="ltr">{formatPrice(service.price, settings)}</b> {service.unit}</> : 'السعر حسب التفاصيل'}</p>
                <div className="flex items-center gap-1.5">
                  <MoveButtons index={i} count={services.length} name={service.name} onMove={(to) => void move(i, to)} />
                  <button type="button" className="btn btn-quiet btn-sm" onClick={() => editor.edit(service)}><PencilSimpleIcon size={18} aria-hidden="true" />عدّل<span className="sr-only"> خدمة {service.name}</span></button>
                  <button type="button" className="grid size-11 place-items-center rounded-xl text-danger transition-colors hover:bg-[#fdecea]" aria-label={`احذف خدمة ${service.name}`} onClick={() => void remove(service)}><TrashIcon size={20} aria-hidden="true" /></button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Sheet title={draft?.name || 'خدمة جديدة'} open={editor.open} dirty={editor.dirty} onClose={editor.close} check={check} onSave={save}>
        {draft && (
          <div key={editor.session} className="grid gap-6">
            <Panel>
              <TextField id="s-name" label="اسم الخدمة" maxLength={60} value={draft.name} onChange={(e) => set({ name: e.target.value })} />
              <SelectField id="s-kind" label="النوع" hint="يحدد اللون والأيقونة" value={draft.kind} onChange={(e) => set({ kind: e.target.value as ServiceKind })}>{KINDS.map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}</SelectField>
              <div className="grid items-end gap-5 sm:grid-cols-2">
                <NumberField label={`السعر (${settings.currencySymbol})`} hint="0 يعني السعر حسب التفاصيل" value={draft.price} onChange={(price) => set({ price })} />
                <TextField id="s-unit" label="السعر مقابل ماذا؟" placeholder="للتصميم الواحد" maxLength={40} value={draft.unit} onChange={(e) => set({ unit: e.target.value })} />
              </div>
              <Switch label="السعر يبدأ من" hint="يظهر قبل السعر كلمة «من» لأن المبلغ يزيد حسب العمل" checked={draft.priceFrom} onChange={(priceFrom) => set({ priceFrom })} />
            </Panel>
            <Panel title="الوصف">
              <TextField id="s-short" label="جملة قصيرة" maxLength={120} value={draft.short} onChange={(e) => set({ short: e.target.value })} />
              <AreaField id="s-desc" label="شرح الخدمة" rows={4} maxLength={600} value={draft.description} onChange={(e) => set({ description: e.target.value })} />
              <LinesField label="ماذا تشمل" value={draft.includes} onChange={(includes) => set({ includes })} />
              <TextField id="s-delivery" label="مدة التسليم" optional placeholder="من 3 إلى 5 أيام" maxLength={60} value={draft.delivery} onChange={(e) => set({ delivery: e.target.value })} />
            </Panel>
            <Panel>
              <Rows<Question>
                label="أسئلة الاستبيان لهذه الخدمة" items={draft.questions} add="أضف سؤالاً" onChange={(questions) => set({ questions })}
                make={() => ({ id: makeId(), label: '', type: 'choice', options: [], required: false })}
                render={(q, patch) => (
                  <div key={q.id} className="grid gap-4">
                    <TextField id={`q-l-${q.id}`} label="السؤال" maxLength={120} value={q.label} onChange={(e) => patch({ label: e.target.value })} />
                    <SelectField id={`q-t-${q.id}`} label="نوع الجواب" value={q.type} onChange={(e) => patch({ type: e.target.value as Question['type'] })}>{(Object.keys(TYPE_LABEL) as Question['type'][]).map((t) => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}</SelectField>
                    {hasOptions(q) && <LinesField label="الخيارات" hint="كل خيار في سطر" value={q.options} onChange={(options) => patch({ options })} />}
                    <Switch label="سؤال مطلوب" hint="المطلوب فقط يظهر عند طلب باقة" checked={q.required} onChange={(required) => patch({ required })} />
                  </div>
                )}
              />
            </Panel>
            <Panel><Switch label="تظهر في الموقع" checked={draft.active} onChange={(active) => set({ active })} /></Panel>
          </div>
        )}
      </Sheet>
    </>
  );
}
