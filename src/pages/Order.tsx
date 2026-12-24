import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, MinusIcon, PlusIcon, WhatsappLogoIcon } from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { ActionLink, WhatsappButton } from '@/components/ActionLink';
import { AreaField, Choices, FieldError, TextField } from '@/components/fields';
import { KIND_ICON } from '@/components/icons';
import { PackageClips } from '@/components/PackageCard';
import { PageIntro } from '@/components/sections';
import { getPublicBackend } from '@/data/backend';
import { useContact, useSite } from '@/data/SiteProvider';
import { usePageMeta } from '@/lib/meta';
import { ASSETS, buildOrder, CHANNELS, emptyForm, type Errors, GOALS, LIMITS, MAX_QTY, type OrderForm, orderLines, orderQuestions, orderTotal, PLATFORMS, stepErrors } from '@/lib/order';
import { formatPrice, packagePrice, splitPayment, toDay } from '@/lib/pricing';
import { scrollToElement } from '@/lib/scroll';
import type { OrderDraft, OrderKind } from '@/lib/types';
import { makeRef } from '@/lib/validation';
import { orderMessage, whatsappLink } from '@/lib/whatsapp';

const DRAFT = 'ramsha.order.draft';
const STEPS = ['ماذا تريد', 'عن مشروعك', 'معلومات التواصل', 'مراجعة الطلب'];

function savedDraft(): OrderForm {
  try {
    return { ...emptyForm, ...(JSON.parse(sessionStorage.getItem(DRAFT) ?? '{}') as Partial<OrderForm>) };
  } catch {
    return emptyForm;
  }
}

function Stepper({ step, onGo }: { step: number; onGo: (step: number) => void }) {
  return (
    <ol className="relative grid grid-cols-4 gap-2" aria-label="مراحل الطلب">
      {STEPS.map((label, i) => (
        <li key={label} aria-current={i === step ? 'step' : undefined}>
          <button type="button" disabled={i >= step} onClick={() => onGo(i)} className="flex h-full min-h-14 w-full flex-col justify-start text-start disabled:cursor-default">
            <span className="block h-1.5 w-full flex-none overflow-hidden rounded-full bg-[#d3e3e5]">
              <span className={`block h-full origin-right rounded-full bg-coral transition-transform duration-500 ease-in-out ${i <= step ? 'scale-x-100' : 'scale-x-0'}`} />
            </span>
            <span className={`mt-2 block text-[0.82rem] leading-snug sm:text-base ${i === step ? 'font-bold' : 'text-ink-2'}`}>{label}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

function PriceSplit({ total, priceFrom }: { total: number; priceFrom: boolean }) {
  const { settings } = useSite();
  if (!settings.showPrices || total <= 0) return <p className="text-ink-2">نرسل لك السعر بعد مراجعة التفاصيل.</p>;
  const { deposit, rest } = splitPayment(total, settings.depositPercent);
  const money = (n: number) => <span className="num font-bold" dir="ltr">{formatPrice(n, settings)}</span>;
  return (
    <div>
      <p className="flex items-baseline justify-between gap-4"><span className="font-semibold">{priceFrom ? 'السعر المبدئي' : 'المجموع'}</span><span className="num text-3xl font-extrabold" dir="ltr">{formatPrice(total, settings)}</span></p>
      <div aria-hidden="true" className="mt-3 flex h-3 gap-[3px]">
        <motion.span className="rounded-[4px] bg-coral" initial={false} animate={{ flexGrow: settings.depositPercent }} style={{ flexBasis: 0 }} />
        <motion.span className="rounded-[4px] bg-[#a5bbc1]" initial={false} animate={{ flexGrow: 100 - settings.depositPercent }} style={{ flexBasis: 0 }} />
      </div>
      <dl className="mt-3 grid gap-1">
        <div className="flex justify-between gap-4"><dt className="text-ink-2">عند البدء ({settings.depositPercent}%)</dt><dd>{money(deposit)}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-ink-2">عند الاستلام ({100 - settings.depositPercent}%)</dt><dd>{money(rest)}</dd></div>
      </dl>
      {priceFrom && <p className="mt-3 text-[0.95rem] text-ink-2">نثبّت السعر النهائي معك بعد معرفة التفاصيل.</p>}
    </div>
  );
}

function Summary({ form }: { form: OrderForm }) {
  const { services, packages, settings } = useSite();
  const pkg = form.kind === 'package' ? packages.find((p) => p.id === form.packageId) : undefined;
  const lines = orderLines(form, { services, packages });
  const { total, priceFrom } = orderTotal(form, { services, packages });
  return (
    <div className="rounded-[1.75rem] bg-white p-6 shadow-lift ring-1 ring-line sm:p-7">
      <h2 className="text-xl">ملخص طلبك</h2>
      <div className="my-5 border-y border-line py-5">
        {pkg && <><p className="font-display text-lg font-bold">باقة {pkg.name}</p><PackageClips pkg={pkg} className="mt-3 !h-6" /></>}
        {lines.length > 0 && (
          <ul className="grid gap-2">
            {lines.map((l) => (
              <li key={l.id} className="flex justify-between gap-4">
                <span>{l.name}{l.qty > 1 && <> <span className="num font-bold" dir="ltr">×{l.qty}</span></>}</span>
                {settings.showPrices && l.price > 0 && <span className="num" dir="ltr">{formatPrice(l.price * l.qty, settings)}</span>}
              </li>
            ))}
          </ul>
        )}
        {form.kind === 'unsure' && <p>نساعدك في اختيار الخدمة المناسبة</p>}
        {!pkg && !lines.length && form.kind !== 'unsure' && <p className="text-ink-2">تظهر هنا اختياراتك وسعرها.</p>}
      </div>
      <PriceSplit total={total} priceFrom={priceFrom} />
    </div>
  );
}

type StepProps = { form: OrderForm; set: (patch: Partial<OrderForm>) => void; errors: Errors };

function ChooseStep({ form, set, errors }: StepProps) {
  const { packages, services, settings } = useSite();
  const modes: { kind: OrderKind; title: string; text: string }[] = [
    ...(packages.length ? [{ kind: 'package' as const, title: 'باقة جاهزة', text: 'أكثر من خدمة بسعر أقل' }] : []),
    ...(services.length ? [{ kind: 'services' as const, title: 'خدمة أو أكثر', text: 'تحدد الخدمة والكمية' }] : []),
    { kind: 'unsure', title: 'ساعدوني أختار', text: 'تصف حاجتك ونقترح عليك' },
  ];
  const setQty = (id: string, qty: number) => set({ qty: { ...form.qty, [id]: Math.min(MAX_QTY, Math.max(0, qty)) } });
  return (
    <div className="grid gap-9">
      <fieldset id="kind">
        <legend className="sr-only">نوع الطلب</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {modes.map((m) => (
            <label key={m.kind} className="pick">
              <input className="sr-only" type="radio" name="kind" checked={form.kind === m.kind} onChange={() => set({ kind: m.kind })} />
              <span className="font-display text-lg font-bold">{m.title}</span>
              <span className="text-[0.95rem] text-ink-2">{m.text}</span>
            </label>
          ))}
        </div>
        <FieldError id="kind-error">{errors.kind}</FieldError>
      </fieldset>

      {form.kind === 'package' && (
        <fieldset id="packageId">
          <legend className="h-card mb-4">أي باقة؟</legend>
          <div className="grid gap-3">
            {packages.map((p) => (
              <label key={p.id} className="pick">
                <input className="sr-only" type="radio" name="package" checked={form.packageId === p.id} onChange={() => set({ packageId: p.id })} />
                <span className="flex flex-wrap items-baseline justify-between gap-x-4"><span className="font-display text-lg font-bold">{p.name}</span>{settings.showPrices && p.price > 0 && <span className="num text-xl font-extrabold" dir="ltr">{formatPrice(packagePrice(p), settings)}</span>}</span>
                <span className="text-ink-2">{p.items.map((i) => (i.qty > 1 ? `${i.label} \u200E×${i.qty}\u200E` : i.label)).join('، ')}</span>
                <PackageClips pkg={p} className="mt-3 !h-4" />
              </label>
            ))}
          </div>
          <FieldError id="packageId-error">{errors.packageId}</FieldError>
        </fieldset>
      )}

      {form.kind === 'services' && (
        <fieldset id="services">
          <legend className="h-card mb-4">ماذا تحتاج وكم؟</legend>
          <ul className="grid gap-3">
            {services.map((s) => {
              const Icon = KIND_ICON[s.kind];
              const qty = form.qty[s.id] ?? 0;
              return (
                <li key={s.id} data-kind={s.kind} className={`flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl p-4 ring-[1.5px] transition-[background-color,box-shadow] duration-200 ${qty ? 'bg-(--k-soft) ring-(--k)' : 'bg-white ring-[#c8d8db]'}`}>
                  <Icon size={28} weight={qty ? 'fill' : 'regular'} aria-hidden="true" className="flex-none text-(--k-deep)" />
                  <div className="min-w-[10rem] flex-1">
                    <p className="font-display font-bold">{s.name}</p>
                    {settings.showPrices && s.price > 0 && <p className="text-[0.95rem] text-ink-2">{s.priceFrom && 'يبدأ من '}<span className="num" dir="ltr">{formatPrice(s.price, settings)}</span> {s.unit}</p>}
                  </div>
                  <div className="flex items-center gap-1" role="group" aria-label={`كمية ${s.name}`}>
                    <button type="button" className="btn btn-quiet size-11 min-h-0 rounded-xl p-0" onClick={() => setQty(s.id, qty + 1)} disabled={qty >= MAX_QTY} aria-label={`زد ${s.name}`}><PlusIcon size={18} weight="bold" aria-hidden="true" /></button>
                    <output className="num w-9 text-center text-lg font-bold" aria-live="polite">{qty}</output>
                    <button type="button" className="btn btn-quiet size-11 min-h-0 rounded-xl p-0" onClick={() => setQty(s.id, qty - 1)} disabled={!qty} aria-label={`أنقص ${s.name}`}><MinusIcon size={18} weight="bold" aria-hidden="true" /></button>
                  </div>
                </li>
              );
            })}
          </ul>
          <FieldError id="services-error">{errors.services}</FieldError>
        </fieldset>
      )}
    </div>
  );
}

function ProjectStep({ form, set, errors }: StepProps) {
  const site = useSite();
  const groups = orderQuestions(form, site);
  const answer = (id: string, value: string | string[]) => set({ answers: { ...form.answers, [id]: value } });
  return (
    <div className="grid gap-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField id="business" label="اسم المشروع أو النشاط" value={form.business} maxLength={LIMITS.business} error={errors.business} onChange={(e) => set({ business: e.target.value })} autoComplete="organization" />
        <TextField id="sector" label="المجال" optional placeholder="مطعم، عيادة، متجر ملابس" value={form.sector} maxLength={LIMITS.sector} onChange={(e) => set({ sector: e.target.value })} />
      </div>
      <Choices id="goals" label="ما هدفك من هذا الطلب؟" hint="اختر واحداً أو أكثر" multi options={GOALS} value={form.goals} error={errors.goals} onChange={(goals) => set({ goals })} />
      <Choices id="platforms" label="أين ستنشر العمل؟" optional multi options={PLATFORMS} value={form.platforms} onChange={(platforms) => set({ platforms })} />

      {groups.map(({ service, questions }) => (
        <section key={service.id} data-kind={service.kind} className="grid gap-6 rounded-2xl bg-(--k-soft) p-5 sm:p-6">
          <h3 className="h-card">أسئلة عن {service.name}</h3>
          {questions.map((q) => {
            const id = `q-${q.id}`;
            const value = form.answers[q.id];
            if (q.type === 'choice' || q.type === 'multi') {
              return <Choices key={q.id} id={id} label={q.label} optional={!q.required} multi={q.type === 'multi'} options={q.options} value={Array.isArray(value) ? value : value ? [value] : []} error={errors[id]} onChange={(v) => answer(q.id, q.type === 'multi' ? v : v[0])} />;
            }
            const text = typeof value === 'string' ? value : '';
            return q.type === 'longtext'
              ? <AreaField key={q.id} id={id} label={q.label} optional={!q.required} value={text} maxLength={LIMITS.answer} error={errors[id]} onChange={(e) => answer(q.id, e.target.value)} />
              : <TextField key={q.id} id={id} label={q.label} optional={!q.required} value={text} maxLength={LIMITS.answer} inputMode={q.type === 'number' ? 'numeric' : undefined} error={errors[id]} onChange={(e) => answer(q.id, e.target.value)} />;
          })}
        </section>
      ))}

      <AreaField id="description" label={form.kind === 'unsure' ? 'ماذا تحتاج؟' : 'تفاصيل تساعدنا'} optional={form.kind !== 'unsure'} hint="من جمهورك؟ ما الذي يميز مشروعك؟ ماذا تحب أن يظهر في العمل؟" value={form.description} maxLength={LIMITS.description} error={errors.description} onChange={(e) => set({ description: e.target.value })} />
      <Choices id="assets" label="ما الجاهز عندك؟" optional multi options={ASSETS} value={form.assets} onChange={(assets) => set({ assets })} />
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField id="links" label="روابط حسابك أو أعمال تعجبك" optional value={form.links} maxLength={LIMITS.links} onChange={(e) => set({ links: e.target.value })} />
        <TextField id="deadline" label="موعد التسليم المطلوب" optional type="date" min={toDay(new Date())} value={form.deadline} onChange={(e) => set({ deadline: e.target.value })} />
      </div>
    </div>
  );
}

function ContactStep({ form, set, errors }: StepProps) {
  const { settings } = useSite();
  return (
    <div className="grid gap-7">
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField id="name" label="اسمك" autoComplete="name" value={form.name} maxLength={LIMITS.name} error={errors.name} onChange={(e) => set({ name: e.target.value })} />
        <TextField id="phone" label="رقم الواتساب" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" className="text-right" placeholder="+970 59 000 0000" value={form.phone} maxLength={LIMITS.phone} error={errors.phone} onChange={(e) => set({ phone: e.target.value })} />
        <TextField id="email" label="البريد الإلكتروني" optional={form.channel !== 'بريد إلكتروني'} type="email" autoComplete="email" dir="ltr" className="text-right" value={form.email} maxLength={LIMITS.email} error={errors.email} onChange={(e) => set({ email: e.target.value })} />
        <TextField id="city" label="المدينة أو الدولة" optional autoComplete="address-level2" value={form.city} maxLength={LIMITS.city} onChange={(e) => set({ city: e.target.value })} />
      </div>
      <Choices id="channel" label="كيف تفضّل أن نتواصل معك؟" options={CHANNELS} value={[form.channel]} onChange={([channel]) => set({ channel })} />
      {settings.payMethods.length > 0 && <Choices id="payMethod" label="طريقة الدفع المناسبة لك" hint={settings.payNote} options={settings.payMethods} value={[form.payMethod]} error={errors.payMethod} onChange={([payMethod]) => set({ payMethod })} />}
    </div>
  );
}

function ReviewStep({ draft, onEdit }: { draft: OrderDraft; onEdit: (step: number) => void }) {
  const blocks: { step: number; title: string; rows: [string, string][] }[] = [
    {
      step: 1, title: 'عن مشروعك', rows: [
        ['المشروع', [draft.business, draft.sector].filter(Boolean).join('، ')], ['الهدف', draft.goals.join('، ')], ['النشر على', draft.platforms.join('، ')],
        ...draft.answers.map(({ q, a }): [string, string] => [q, a]), ['التفاصيل', draft.description], ['الجاهز عندك', draft.assets.join('، ')], ['روابط', draft.links], ['موعد التسليم', draft.deadline],
      ],
    },
    { step: 2, title: 'معلومات التواصل', rows: [['الاسم', draft.name], ['الواتساب', `+${draft.phone}`], ['البريد', draft.email], ['المدينة', draft.city], ['التواصل عبر', draft.channel], ['الدفع', draft.payMethod]] },
  ];
  return (
    <div className="grid gap-5">
      {blocks.map((b) => (
        <section key={b.title} className="rounded-2xl bg-white p-5 ring-1 ring-line sm:p-6">
          <div className="flex items-center justify-between"><h3 className="h-card">{b.title}</h3><button type="button" className="min-h-11 px-2 font-semibold" onClick={() => onEdit(b.step)}><span className="link">عدّل</span></button></div>
          <dl className="mt-2 grid gap-2.5">
            {b.rows.filter(([, v]) => v).map(([k, v]) => <div key={k} className="grid gap-x-6 sm:grid-cols-[11rem_1fr]"><dt className="text-ink-2">{k}</dt><dd className="font-medium break-words whitespace-pre-line"><bdi>{v}</bdi></dd></div>)}
          </dl>
        </section>
      ))}
      <p className="text-[0.95rem] text-ink-2">نستخدم معلوماتك للرد على هذا الطلب فقط. لا يُسحب منك أي مبلغ الآن.</p>
    </div>
  );
}

function Done({ draft }: { draft: OrderDraft }) {
  const { settings } = useSite();
  const { whatsapp, number } = useContact();
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); title.current?.focus(); }, []);
  return (
    <section className="wrap grid justify-items-center py-20 text-center sm:py-28">
      <motion.span className="grid size-24 place-items-center rounded-[1.75rem] bg-[#d6f0ec] text-good" initial={{ opacity: 0, rotate: -90, scale: 0.8 }} animate={{ opacity: 1, rotate: 0, scale: 1 }} transition={{ type: 'spring', duration: 0.9, bounce: 0.35 }}>
        <CheckIcon size={48} weight="bold" aria-hidden="true" />
      </motion.span>
      <h1 ref={title} tabIndex={-1} className="h-section mt-8 outline-none">وصلنا طلبك يا {draft.name.split(' ')[0]}</h1>
      <p className="mt-4 max-w-[52ch] text-lg text-ink-2">نراجع التفاصيل ونتواصل معك عبر {draft.channel === 'واتساب' ? 'الواتساب' : draft.channel} لنتفق على السعر النهائي وموعد البدء.</p>
      <p className="mt-6 rounded-2xl bg-white px-7 py-4 ring-1 ring-line">رقم الطلب <b className="num ms-2 text-2xl select-all" dir="ltr">{draft.ref}</b></p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {whatsapp && <a className="btn btn-whatsapp" href={whatsappLink(number, orderMessage(settings.brandName, draft, settings))} target="_blank" rel="noreferrer"><WhatsappLogoIcon size={22} weight="fill" aria-hidden="true" />أرسل رقم الطلب على الواتساب</a>}
        <ActionLink to="/work" tone="quiet">شاهد أعمالنا</ActionLink>
      </div>
    </section>
  );
}

export default function Order() {
  usePageMeta('اطلب خدمتك', 'استبيان قصير تختار فيه الباقة أو الخدمة وتترك معلومات التواصل، ويظهر لك السعر وقيمة كل دفعة.');
  const site = useSite();
  const { services, packages, settings } = site;
  const { whatsapp, number } = useContact();
  const calm = useReducedMotion();
  const [params] = useSearchParams();
  const [form, setForm] = useState(savedDraft);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState<OrderDraft | null>(null);
  const [ref] = useState(makeRef);
  const trap = useRef<HTMLInputElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // Links from cards say what was picked: ?package=, ?service= or ?mode=services.
  useEffect(() => {
    const packageId = params.get('package');
    const service = params.get('service');
    if (packageId) setForm((f) => ({ ...f, kind: 'package', packageId }));
    else if (service) setForm((f) => ({ ...f, kind: 'services', qty: { ...f.qty, [service]: Math.max(1, f.qty[service] ?? 0) } }));
    else if (params.get('mode') === 'services') setForm((f) => ({ ...f, kind: 'services' }));
    setStep(0);
  }, [params]);

  useEffect(() => {
    try {
      if (!done) sessionStorage.setItem(DRAFT, JSON.stringify(form));
    } catch {
      // Private windows may refuse storage; the form still works.
    }
  }, [form, done]);

  const set = (patch: Partial<OrderForm>) => {
    setForm((f) => ({ ...f, ...patch }));
    if (Object.keys(errors).length) setErrors({});
  };

  const go = (next: number) => {
    setErrors({});
    setFailed(false);
    setStep(next);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      if (top.current) scrollToElement(top.current);
    });
  };

  const draft = useMemo(() => buildOrder(form, { services, packages }, settings, ref), [form, services, packages, settings, ref]);
  const questions = orderQuestions(form, site).flatMap((g) => g.questions);
  const wanted = draft.packageName ? `باقة ${draft.packageName}` : draft.lines.map((l) => l.name).join('، ') || 'خدمة من خدماتكم';

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    if (step < 3) {
      const found = stepErrors(step, form, site, settings);
      setErrors(found);
      const first = Object.keys(found)[0];
      if (!first) return go(step + 1);
      const el = document.getElementById(first);
      if (el) {
        scrollToElement(el);
        (el.matches('input, textarea, select') ? el : el.querySelector<HTMLElement>('input, button'))?.focus({ preventScroll: true });
      }
      return;
    }
    // Settings or a price may have changed while the visitor was typing, so check every step again.
    for (const s of [0, 1, 2]) {
      const found = stepErrors(s, form, site, settings);
      if (Object.keys(found).length) {
        go(s);
        setErrors(found);
        return;
      }
    }
    setSending(true);
    setFailed(false);
    try {
      // Only a bot fills the hidden field. If autofill ever did, the visitor is told and a second press goes through.
      if (trap.current?.value) {
        trap.current.value = '';
        throw new Error('hidden field was filled');
      }
      await (await getPublicBackend()).createOrder(draft);
      sessionStorage.removeItem(DRAFT);
      setDone(draft);
    } catch (error) {
      console.error(error);
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  if (done) return <Done draft={done} />;
  if (!settings.acceptOrders) {
    return (
      <PageIntro title="الطلبات متوقفة مؤقتاً" text={settings.closedMessage}>
        <div className="mt-8 pb-24"><WhatsappButton>راسلنا على الواتساب</WhatsappButton></div>
      </PageIntro>
    );
  }

  const Step = [ChooseStep, ProjectStep, ContactStep][step];
  return (
    <>
      <PageIntro title="احكِ لنا ماذا تحتاج" text="أربع خطوات قصيرة، وترى السعر وقيمة كل دفعة قبل الإرسال.">
        {whatsapp && <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3"><WhatsappButton wanted={wanted} questions={questions} className="btn-sm">أجب على الواتساب بدل الاستبيان</WhatsappButton></div>}
      </PageIntro>
      <div ref={top} className="wrap grid items-start gap-10 pb-[clamp(4.5rem,9vw,8rem)] lg:grid-cols-[1fr_22rem] lg:gap-14">
        <form noValidate onSubmit={submit} aria-busy={sending}>
          <Stepper step={step} onGo={go} />
          <h2 ref={heading} tabIndex={-1} className="h-section mt-9 mb-7 !text-[clamp(1.6rem,1.3rem+1vw,2.1rem)] outline-none">{STEPS[step]}</h2>
          <motion.div key={step} initial={{ opacity: 0, x: calm ? 0 : -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}>
            {Step ? <Step form={form} set={set} errors={errors} /> : <ReviewStep draft={draft} onEdit={go} />}
          </motion.div>
          <div aria-hidden="true" className="sr-only"><label>اترك هذا الحقل فارغاً<input ref={trap} tabIndex={-1} autoComplete="off" name="lf-check" data-1p-ignore="" data-lpignore="true" /></label></div>
          <div className="mt-8 lg:hidden">{step !== 1 && <Summary form={form} />}</div>
          {failed && (
            <div role="alert" className="mt-6 rounded-2xl bg-[#fdecea] p-5">
              <p className="font-semibold text-danger">لم يصل الطلب. تأكد من الإنترنت واضغط إرسال مرة أخرى.</p>
              {whatsapp && <p className="mt-1">أو <a className="link" href={whatsappLink(number, orderMessage(settings.brandName, draft, settings))} target="_blank" rel="noreferrer">أرسله لنا على الواتساب</a>، وإجاباتك محفوظة هنا.</p>}
            </div>
          )}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
            {step > 0 ? <button type="button" className="btn btn-quiet" onClick={() => go(step - 1)} disabled={sending}><ArrowRightIcon size={18} weight="bold" aria-hidden="true" />رجوع</button> : <span />}
            <button type="submit" className="btn btn-primary max-sm:flex-1" disabled={sending}>
              {step < 3 ? <>التالي<ArrowLeftIcon size={18} weight="bold" className="icon-go" aria-hidden="true" /></> : sending ? 'جاري الإرسال' : 'أرسل الطلب'}
            </button>
          </div>
        </form>
        <aside className="sticky top-28 hidden lg:block" aria-label="ملخص الطلب"><Summary form={form} /></aside>
      </div>
    </>
  );
}
