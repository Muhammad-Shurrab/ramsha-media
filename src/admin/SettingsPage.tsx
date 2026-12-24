import { DownloadSimpleIcon, UploadSimpleIcon } from '@phosphor-icons/react';
import { type FormEvent, useState } from 'react';
import { useSearchParams } from 'react-router';
import { AreaField, TextField } from '@/components/fields';
import { SOCIALS } from '@/components/icons';
import { isDemo } from '@/data/config';
import { toPackage, toProject, toService, toSettings } from '@/data/normalize';
import { formatPrice, splitPayment, toDay } from '@/lib/pricing';
import { PLACEHOLDER_EMAIL, SOCIAL_HOME } from '@/lib/seed';
import type { Settings, SiteContent, SocialKey } from '@/lib/types';
import { emailError, normalizePhone, phoneError, safeUrl } from '@/lib/validation';
import { useAdmin } from './context';
import { download } from './orderTools';
import { AdminTitle, LinesField, NumberField, Panel, Rows, Switch } from './ui';

const TABS = [
  { id: 'general', label: 'عام' }, { id: 'texts', label: 'النصوص' }, { id: 'contact', label: 'التواصل' }, { id: 'money', label: 'الدفع والأسعار' },
  { id: 'search', label: 'محركات البحث' }, { id: 'account', label: 'الحساب والنسخ' },
] as const;
type Tab = (typeof TABS)[number]['id'];

interface SectionProps {
  s: Settings;
  set: (patch: Partial<Settings>) => void;
}

function General({ s, set }: SectionProps) {
  return (
    <>
      <Panel title="استقبال الطلبات">
        <Switch label="نستقبل طلبات جديدة" hint="عند إيقافه تظهر رسالة بدل نموذج الطلب" checked={s.acceptOrders} onChange={(acceptOrders) => set({ acceptOrders })} />
        {!s.acceptOrders && <AreaField id="g-closed" label="رسالة التوقف" rows={2} maxLength={300} value={s.closedMessage} onChange={(e) => set({ closedMessage: e.target.value })} />}
        <Switch label="أظهر الأسعار" hint="عند إيقافه يظهر «السعر حسب التفاصيل»" checked={s.showPrices} onChange={(showPrices) => set({ showPrices })} />
        <Switch label="أظهر أزرار الواتساب" checked={s.showWhatsapp} onChange={(showWhatsapp) => set({ showWhatsapp })} />
      </Panel>
      <Panel title="شريط الإعلان" text="سطر أعلى الموقع تعلن فيه عن عرض أو خبر.">
        <Switch label="أظهر الشريط" checked={s.announcementOn} onChange={(announcementOn) => set({ announcementOn })} />
        <TextField id="g-ann" label="النص" maxLength={90} value={s.announcementText} onChange={(e) => set({ announcementText: e.target.value })} />
        <TextField id="g-annlink" label="يفتح عند الضغط" optional hint="صفحة من موقعك مثل ‎/packages أو رابط كامل" dir="ltr" className="text-right" value={s.announcementLink} onChange={(e) => set({ announcementLink: e.target.value })} />
      </Panel>
      <Panel title="وضع الصيانة" text="يخفي كل صفحات الموقع عن الزوار. تبقى لوحة التحكم مفتوحة لك.">
        <Switch label="فعّل وضع الصيانة" checked={s.maintenance} onChange={(maintenance) => set({ maintenance })} />
        {s.maintenance && <TextField id="g-main" label="ماذا يرى الزائر" maxLength={120} value={s.maintenanceText} onChange={(e) => set({ maintenanceText: e.target.value })} />}
      </Panel>
    </>
  );
}

function Texts({ s, set }: SectionProps) {
  return (
    <>
      <Panel title="الاسم والواجهة">
        <TextField id="t-brand" label="اسم الوكالة" hint="يظهر في النصوص ورسائل الواتساب. الشعار نفسه مرسوم داخل ملفات الموقع." maxLength={40} value={s.brandName} onChange={(e) => set({ brandName: e.target.value })} />
        <TextField id="t-hero" label="العنوان الكبير" maxLength={60} value={s.heroTitle} onChange={(e) => set({ heroTitle: e.target.value })} />
        <AreaField id="t-herotext" label="النص تحت العنوان" rows={3} maxLength={260} value={s.heroText} onChange={(e) => set({ heroText: e.target.value })} />
      </Panel>
      <Panel title="من نحن">
        <TextField id="t-about" label="العنوان" maxLength={90} value={s.aboutTitle} onChange={(e) => set({ aboutTitle: e.target.value })} />
        <AreaField id="t-abouttext" label="النبذة" rows={6} maxLength={1500} value={s.aboutText} onChange={(e) => set({ aboutText: e.target.value })} />
        <Rows
          label="كيف نشتغل" items={s.promises} add="أضف نقطة" make={() => ({ title: '', text: '' })} onChange={(promises) => set({ promises })}
          render={(p, patch, i) => <><TextField id={`t-p-${i}`} label="العنوان" maxLength={60} value={p.title} onChange={(e) => patch({ title: e.target.value })} /><AreaField id={`t-pt-${i}`} label="الشرح" rows={2} maxLength={240} value={p.text} onChange={(e) => patch({ text: e.target.value })} /></>}
        />
        <Rows
          label="أرقام الوكالة" items={s.stats} add="أضف رقماً" make={() => ({ value: '', label: '' })} onChange={(stats) => set({ stats })}
          render={(p, patch, i) => <div className="grid gap-4 sm:grid-cols-2"><TextField id={`t-sv-${i}`} label="الرقم" placeholder="40+" maxLength={12} value={p.value} onChange={(e) => patch({ value: e.target.value })} /><TextField id={`t-sl-${i}`} label="ماذا يعني" placeholder="مشروع سلّمناه" maxLength={40} value={p.label} onChange={(e) => patch({ label: e.target.value })} /></div>}
        />
      </Panel>
      <Panel title="الأسئلة الشائعة">
        <Rows
          label="الأسئلة" items={s.faq} add="أضف سؤالاً" make={() => ({ q: '', a: '' })} onChange={(faq) => set({ faq })}
          render={(f, patch, i) => <><TextField id={`t-q-${i}`} label="السؤال" maxLength={140} value={f.q} onChange={(e) => patch({ q: e.target.value })} /><AreaField id={`t-a-${i}`} label="الجواب" rows={2} maxLength={700} value={f.a} onChange={(e) => patch({ a: e.target.value })} /></>}
        />
      </Panel>
    </>
  );
}

function Contact({ s, set }: SectionProps) {
  const phone = s.whatsapp ? phoneError(s.whatsapp) : '';
  return (
    <>
      <Panel title="بيانات التواصل">
        <TextField id="c-wa" label="رقم الواتساب" hint="مع مقدمة الدولة وبدون أصفار في البداية، مثل 970591234567" type="tel" inputMode="tel" dir="ltr" className="text-right" error={phone} value={s.whatsapp} onChange={(e) => set({ whatsapp: e.target.value })} />
        <TextField id="c-email" label="البريد الإلكتروني" type="email" dir="ltr" className="text-right" placeholder={PLACEHOLDER_EMAIL} error={emailError(s.email)} value={s.email === PLACEHOLDER_EMAIL ? '' : s.email} onChange={(e) => set({ email: e.target.value })} />
        <TextField id="c-phone" label="رقم للمكالمات" optional type="tel" dir="ltr" className="text-right" value={s.phone} onChange={(e) => set({ phone: e.target.value })} />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField id="c-loc" label="المدينة أو العنوان" optional maxLength={80} value={s.location} onChange={(e) => set({ location: e.target.value })} />
          <TextField id="c-hours" label="أوقات العمل" optional placeholder="السبت إلى الخميس، 9 حتى 5" maxLength={80} value={s.hours} onChange={(e) => set({ hours: e.target.value })} />
        </div>
      </Panel>
      <Panel title="حسابات السوشيال ميديا" text="الحساب الذي تتركه فارغاً لا تظهر أيقونته في الموقع.">
        {(Object.keys(SOCIALS) as SocialKey[]).map((key) => {
          const { label, Icon } = SOCIALS[key];
          const value = s.socials[key];
          const shown = value === SOCIAL_HOME[key] ? '' : value;
          return (
            <div key={key} className="flex items-end gap-3">
              <span className="grid size-[3.1rem] flex-none place-items-center rounded-xl bg-mist"><Icon size={24} aria-hidden="true" /></span>
              <div className="min-w-0 flex-1"><TextField id={`c-${key}`} label={label} dir="ltr" className="text-right" placeholder="https://" error={shown.trim() && !safeUrl(shown) ? 'الرابط غير صحيح.' : ''} value={shown} onChange={(e) => set({ socials: { ...s.socials, [key]: e.target.value } })} /></div>
            </div>
          );
        })}
      </Panel>
    </>
  );
}

function Money({ s, set }: SectionProps) {
  const { deposit, rest } = splitPayment(100, s.depositPercent);
  return (
    <>
      <Panel title="تقسيم الدفع">
        <NumberField label="الدفعة الأولى %" max={100} hint={`مثال: طلب بسعر ${formatPrice(100, s)} يُدفع ${formatPrice(deposit, s)} عند البدء و${formatPrice(rest, s)} عند الاستلام`} value={s.depositPercent} onChange={(depositPercent) => set({ depositPercent })} />
        <LinesField label="طرق الدفع" hint="كل طريقة في سطر. يختار العميل واحدة عند الطلب" value={s.payMethods} onChange={(payMethods) => set({ payMethods })} />
        <AreaField id="m-note" label="ملاحظة الدفع" hint="تظهر للعميل قبل الإرسال" rows={2} maxLength={300} value={s.payNote} onChange={(e) => set({ payNote: e.target.value })} />
      </Panel>
      <Panel title="العملة" text="تغيير الرمز لا يحوّل الأسعار. عدّل أسعار الخدمات والباقات بعده.">
        <TextField id="m-cur" label="رمز العملة" hint="مثل $ أو ₪ أو د.أ أو ر.س" maxLength={6} value={s.currencySymbol} onChange={(e) => set({ currencySymbol: e.target.value })} />
        <Switch label="الرمز بعد الرقم" hint={`الشكل الآن: ${formatPrice(150, s)}`} checked={s.currencyAfter} onChange={(currencyAfter) => set({ currencyAfter })} />
      </Panel>
    </>
  );
}

function Search({ s, set }: SectionProps) {
  return (
    <Panel title="كيف يظهر الموقع في غوغل">
      <TextField id="se-title" label="عنوان الصفحة الرئيسية" hint={`${s.seoTitle.length} حرفاً. الأفضل أقل من 60`} maxLength={90} value={s.seoTitle} onChange={(e) => set({ seoTitle: e.target.value })} />
      <AreaField id="se-desc" label="الوصف" hint={`${s.seoDescription.length} حرفاً. الأفضل أقل من 160`} rows={3} maxLength={300} value={s.seoDescription} onChange={(e) => set({ seoDescription: e.target.value })} />
      <div className="rounded-2xl bg-mist p-5"><p className="text-[1.15rem] font-semibold text-[#17517f]">{s.seoTitle}</p><p className="mt-1 text-[0.95rem] text-ink-2">{s.seoDescription}</p></div>
    </Panel>
  );
}

function PasswordForm() {
  const { backend, run } = useAdmin();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [error, setError] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!current) return setError('اكتب كلمة المرور الحالية.');
    if (next.length < 8) return setError('الكلمة الجديدة أقصر من 8 أحرف.');
    setError('');
    if (await run(() => backend.changePassword(current, next), 'تغيّرت كلمة المرور', false)) {
      setCurrent('');
      setNext('');
    }
  };
  return (
    <form noValidate onSubmit={submit} className="grid gap-5">
      <TextField id="a-cur" label="كلمة المرور الحالية" type="password" autoComplete="current-password" dir="ltr" value={current} onChange={(e) => setCurrent(e.target.value)} />
      <TextField id="a-new" label="كلمة المرور الجديدة" hint="8 أحرف على الأقل" type="password" autoComplete="new-password" dir="ltr" error={error} value={next} onChange={(e) => setNext(e.target.value)} />
      <button type="submit" className="btn btn-quiet btn-sm justify-self-start">غيّر كلمة المرور</button>
    </form>
  );
}

/** Reads a backup made by this panel. Every item passes through the same gap-filling as stored data. */
export function parseBackup(text: string): SiteContent {
  const raw = JSON.parse(text) as Partial<SiteContent>;
  const lists = [raw.services, raw.packages, raw.projects];
  if (!raw.settings || lists.some((list) => !Array.isArray(list) || list.some((x) => typeof x?.id !== 'string' || !x.id || x.id.includes('/')))) throw new Error('هذا الملف ليس نسخة احتياطية من هذا الموقع.');
  return { settings: toSettings(raw.settings), services: raw.services!.map(toService), packages: raw.packages!.map(toPackage), projects: raw.projects!.map(toProject) };
}

function Account({ onRestored }: { onRestored: () => void }) {
  const { backend, content, user, run, confirm, toast } = useAdmin();
  const save = () => {
    const { settings, services, packages, projects } = content;
    download(`ramsha-backup-${toDay(new Date())}.json`, JSON.stringify({ settings, services, packages, projects }, null, 2), 'application/json');
  };
  const restore = async (file?: File) => {
    if (!file) return;
    let backup: SiteContent;
    try {
      backup = parseBackup(await file.text());
    } catch {
      toast('هذا الملف ليس نسخة احتياطية من هذا الموقع.', true);
      return;
    }
    if (await confirm({ title: 'استرجاع النسخة؟', text: 'ستُستبدل الإعدادات والخدمات والباقات والأعمال بما في الملف. الطلبات لا تتغير.', action: 'استرجع النسخة' })
      && (await run(() => backend.seed(backup), 'رجعت النسخة الاحتياطية'))) onRestored();
  };
  return (
    <>
      <Panel title="حسابك">
        {isDemo ? <p className="text-ink-2">في النسخة التجريبية لا يوجد بريد ولا كلمة مرور. بعد ربط Firebase تغيّر كلمة المرور من هنا.</p> : <><p className="text-ink-2">داخل باسم <b dir="ltr">{user.email}</b></p><PasswordForm /></>}
      </Panel>
      <Panel title="نسخة احتياطية" text="ملف فيه الإعدادات والخدمات والباقات والأعمال. الصور المرفوعة تبقى في Firebase ولا تدخل في الملف.">
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn btn-quiet btn-sm" onClick={save}><DownloadSimpleIcon size={18} aria-hidden="true" />نزّل نسخة</button>
          <label className="btn btn-quiet btn-sm cursor-pointer has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-coral"><UploadSimpleIcon size={18} aria-hidden="true" />استرجع من ملف<input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => { void restore(e.target.files?.[0]); e.target.value = ''; }} /></label>
        </div>
      </Panel>
    </>
  );
}

/** First problem that would break the public site, with the tab it lives on. */
export function settingsProblem(s: Settings): { tab: Tab; text: string } | null {
  if (!s.brandName.trim()) return { tab: 'texts', text: 'اكتب اسم الوكالة.' };
  if (!s.heroTitle.trim()) return { tab: 'texts', text: 'اكتب العنوان الكبير.' };
  if (s.whatsapp.trim() && phoneError(s.whatsapp)) return { tab: 'contact', text: 'رقم الواتساب غير صحيح.' };
  if (emailError(s.email)) return { tab: 'contact', text: 'البريد الإلكتروني غير صحيح.' };
  if (Object.values(s.socials).some((url) => url.trim() && !safeUrl(url))) return { tab: 'contact', text: 'في رابط حساب غير صحيح.' };
  if (!s.currencySymbol.trim()) return { tab: 'money', text: 'اكتب رمز العملة.' };
  if (!s.seoTitle.trim()) return { tab: 'search', text: 'اكتب عنوان الصفحة الرئيسية.' };
  return null;
}

export function cleanSettings(s: Settings): Settings {
  const link = s.announcementLink.trim();
  return {
    ...s,
    brandName: s.brandName.trim(),
    whatsapp: normalizePhone(s.whatsapp),
    email: s.email.trim(),
    announcementLink: !link || /^\/(?!\/)/.test(link) ? link : safeUrl(link),
    socials: Object.fromEntries(Object.entries(s.socials).map(([k, url]) => [k, safeUrl(url)])) as Settings['socials'],
    promises: s.promises.filter((p) => p.title.trim()),
    stats: s.stats.filter((p) => p.value.trim() && p.label.trim()),
    faq: s.faq.filter((f) => f.q.trim() && f.a.trim()),
  };
}

interface SettingsPageProps {
  draft: Settings | null;
  setDraft: (draft: Settings | null) => void;
}

export function SettingsPage({ draft, setDraft }: SettingsPageProps) {
  const { content, backend, run, toast } = useAdmin();
  const [params, setParams] = useSearchParams();
  const [session, setSession] = useState(0);
  const [saving, setSaving] = useState(false);
  const tab = TABS.find((t) => t.id === params.get('tab'))?.id ?? 'general';
  const s = draft ?? content.settings;
  const set = (patch: Partial<Settings>) => {
    const next = { ...s, ...patch };
    setDraft(JSON.stringify(next) === JSON.stringify(content.settings) ? null : next);
  };
  const show = (id: Tab) => setParams({ tab: id }, { replace: true });
  const reset = () => {
    setDraft(null);
    setSession((n) => n + 1);
  };
  const save = async () => {
    const problem = settingsProblem(s);
    if (problem) {
      show(problem.tab);
      toast(problem.text, true);
      return;
    }
    setSaving(true);
    if (await run(() => backend.saveSettings(cleanSettings(s)), 'حُفظت الإعدادات')) reset();
    setSaving(false);
  };

  return (
    <>
      <AdminTitle title="الإعدادات" text="تغييراتك تظهر للزوار بعد أن تضغط احفظ." />
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="أقسام الإعدادات">
        {TABS.map((t) => <button key={t.id} type="button" className="chip" aria-pressed={tab === t.id} onClick={() => show(t.id)}>{t.label}</button>)}
      </div>
      <div key={`${tab}-${session}`} className="grid max-w-[46rem] gap-6">
        {tab === 'general' && <General s={s} set={set} />}
        {tab === 'texts' && <Texts s={s} set={set} />}
        {tab === 'contact' && <Contact s={s} set={set} />}
        {tab === 'money' && <Money s={s} set={set} />}
        {tab === 'search' && <Search s={s} set={set} />}
        {tab === 'account' && <Account onRestored={reset} />}
      </div>
      {draft && (
        <div className="sticky bottom-[5.25rem] z-30 mt-6 flex max-w-[46rem] items-center justify-between gap-2 rounded-2xl bg-ink p-2.5 ps-4 sm:p-3 sm:ps-5 text-white shadow-lift lg:bottom-6">
          <p className="font-semibold max-sm:text-[0.95rem]">تعديلات غير محفوظة</p>
          <div className="flex gap-2.5">
            <button type="button" className="min-h-11 rounded-xl px-4 font-display text-[0.925rem] font-semibold transition-colors hover:bg-white/12" onClick={reset}>تراجع</button>
            <button type="button" className="btn btn-sm bg-coral text-ink [--fill:#fff]" disabled={saving} onClick={() => void save()}>{saving ? 'جاري الحفظ' : 'احفظ'}</button>
          </div>
        </div>
      )}
    </>
  );
}
