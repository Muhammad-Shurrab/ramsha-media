import { PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { ART_LABEL } from '@/art/ProjectArt';
import { AreaField, Choices, SelectField, TextField } from '@/components/fields';
import { ProjectCover } from '@/components/MediaImage';
import { KIND_LABEL, KINDS } from '@/lib/kinds';
import type { ArtKey, Metric, Project } from '@/lib/types';
import { makeId, safeUrl, slugify } from '@/lib/validation';
import { useAdmin } from './context';
import { AdminTitle, Empty, ImageField, MoveButtons, moved, NumberField, Panel, Rows, Sheet, Switch, useEditor } from './ui';

export function Projects() {
  const { content: { projects }, backend, run, confirm } = useAdmin();
  const { draft, set, ...editor } = useEditor<Project>();

  const add = () => editor.edit({
    id: makeId(), slug: '', title: '', client: '', sector: '', year: String(new Date().getFullYear()), summary: '', challenge: '', solution: '', impact: '',
    kinds: [], metrics: [], cover: '', art: 'coffee', gallery: [], videoUrl: '', liveUrl: '', quote: '', quoteBy: '', sample: false, featured: true, active: true, order: 0,
  });
  const remove = async (project: Project) => {
    if (await confirm({ title: `حذف عمل ${project.title}؟`, text: 'سيختفي من معرض الأعمال ولا يمكن استرجاعه.', action: 'احذف العمل' })) await run(() => backend.removeItem('projects', project.id), 'حُذف العمل');
  };
  const move = (from: number, to: number) => run(() => Promise.all(moved(projects, from, to).map((p) => backend.saveItem('projects', p))), 'تغيّر الترتيب');
  const slugOf = (p: Project) => slugify(p.slug || p.title) || p.id;
  const check = () => {
    if (!draft) return '';
    if (!draft.title.trim()) return 'اكتب عنوان العمل.';
    if (!draft.kinds.length) return 'اختر نوع العمل: مونتاج، بوستات أو غيرها.';
    if (projects.some((p) => p.id !== draft.id && p.slug === slugOf(draft))) return 'رابط الصفحة مستخدم في عمل آخر. غيّره.';
    if (draft.videoUrl.trim() && !safeUrl(draft.videoUrl)) return 'رابط الفيديو غير صحيح.';
    if (draft.liveUrl.trim() && !safeUrl(draft.liveUrl)) return 'رابط الموقع غير صحيح.';
    if (draft.metrics.some((m) => !m.label.trim())) return 'في رقم بدون اسم. اكتب ماذا يقيس أو احذفه.';
    return '';
  };
  const save = async () => draft !== null && run(() => backend.saveItem('projects', {
    ...draft, title: draft.title.trim(), slug: slugOf(draft), videoUrl: safeUrl(draft.videoUrl), liveUrl: safeUrl(draft.liveUrl), gallery: draft.gallery.filter(Boolean),
  }), 'حُفظ العمل');

  return (
    <>
      <AdminTitle title="الأعمال" text="اعرض ما أنجزته، وماذا تغيّر عند العميل بعد العمل.">
        <button type="button" className="btn btn-primary btn-sm" onClick={add}><PlusIcon size={18} weight="bold" aria-hidden="true" />عمل جديد</button>
      </AdminTitle>
      {projects.length === 0 ? <Empty title="المعرض فارغ" text="أضف أول عمل مع صورة ورقم يوضح الفرق قبل العمل وبعده." /> : (
        <ul className="grid gap-3">
          {projects.map((project, i) => (
            <li key={project.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-3xl bg-white p-4 ring-1 ring-line sm:px-6">
              <div className="aspect-[4/3] w-24 flex-none overflow-hidden rounded-xl"><ProjectCover project={project} /></div>
              <div className="min-w-0 flex-1 basis-48">
                <p className="flex flex-wrap items-center gap-2"><b className="font-display text-lg">{project.title}</b>{project.sample && <span className="rounded-lg bg-[#fff0dc] px-2.5 text-[0.85rem] font-semibold text-[#7a4e00]">نموذجي</span>}{project.featured && <span className="tag">في الرئيسية</span>}{!project.active && <span className="tag">مخفي</span>}</p>
                <p className="text-[0.975rem] text-ink-2">{[project.client, project.sector].filter(Boolean).join('، ')}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <MoveButtons index={i} count={projects.length} name={project.title} onMove={(to) => void move(i, to)} />
                <button type="button" className="btn btn-quiet btn-sm" onClick={() => editor.edit(project)}><PencilSimpleIcon size={18} aria-hidden="true" />عدّل<span className="sr-only"> عمل {project.title}</span></button>
                <button type="button" className="grid size-11 place-items-center rounded-xl text-danger transition-colors hover:bg-[#fdecea]" aria-label={`احذف عمل ${project.title}`} onClick={() => void remove(project)}><TrashIcon size={20} aria-hidden="true" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Sheet title={draft?.title || 'عمل جديد'} open={editor.open} dirty={editor.dirty} onClose={editor.close} check={check} onSave={save}>
        {draft && (
          <div key={editor.session} className="grid gap-6">
            <Panel>
              <TextField id="w-title" label="عنوان العمل" maxLength={90} value={draft.title} onChange={(e) => set({ title: e.target.value })} />
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField id="w-client" label="اسم العميل" maxLength={60} value={draft.client} onChange={(e) => set({ client: e.target.value })} />
                <TextField id="w-sector" label="المجال" placeholder="مطعم، عيادة، متجر" maxLength={40} value={draft.sector} onChange={(e) => set({ sector: e.target.value })} />
                <TextField id="w-year" label="السنة" inputMode="numeric" maxLength={9} dir="ltr" className="text-right" value={draft.year} onChange={(e) => set({ year: e.target.value })} />
                <TextField id="w-slug" label="رابط الصفحة" optional maxLength={80} placeholder={slugOf(draft)} value={draft.slug} onChange={(e) => set({ slug: e.target.value })} />
              </div>
              <Choices id="w-kinds" label="ماذا قدّمت له؟" multi options={KINDS.map((k) => KIND_LABEL[k])} value={draft.kinds.map((k) => KIND_LABEL[k])} onChange={(labels) => set({ kinds: KINDS.filter((k) => labels.includes(KIND_LABEL[k])) })} />
              <AreaField id="w-summary" label="ملخص العمل" hint="يظهر على بطاقة العمل" rows={2} maxLength={240} value={draft.summary} onChange={(e) => set({ summary: e.target.value })} />
            </Panel>
            <Panel title="الصور والروابط">
              <ImageField label="صورة الغلاف" value={draft.cover} onChange={(cover) => set({ cover })} />
              {!draft.cover && <SelectField id="w-art" label="غلاف جاهز بدل الصورة" hint="تظهر ما دام العمل بلا صورة" value={draft.art} onChange={(e) => set({ art: e.target.value as ArtKey })}>{(Object.keys(ART_LABEL) as ArtKey[]).map((a) => <option key={a} value={a}>{ART_LABEL[a]}</option>)}</SelectField>}
              <Rows<string>
                label="صور إضافية" items={draft.gallery} add="أضف صورة" make={() => ''}
                onChange={(gallery) => set({ gallery })}
                render={(src, _patch, i) => <ImageField label={`صورة ${i + 1}`} value={src} onChange={(value) => set({ gallery: draft.gallery.map((g, j) => (j === i ? value : g)) })} />}
              />
              <TextField id="w-video" label="رابط الفيديو" optional hint="يوتيوب، فيميو أو ملف mp4" dir="ltr" className="text-right" value={draft.videoUrl} onChange={(e) => set({ videoUrl: e.target.value })} />
              <TextField id="w-live" label="رابط الموقع أو الحساب" optional dir="ltr" className="text-right" value={draft.liveUrl} onChange={(e) => set({ liveUrl: e.target.value })} />
            </Panel>
            <Panel title="القصة والأثر">
              <AreaField id="w-challenge" label="ماذا كان يحتاج العميل؟" rows={3} maxLength={800} value={draft.challenge} onChange={(e) => set({ challenge: e.target.value })} />
              <AreaField id="w-solution" label="ماذا عملت؟" rows={3} maxLength={800} value={draft.solution} onChange={(e) => set({ solution: e.target.value })} />
              <AreaField id="w-impact" label="ماذا استفاد؟" rows={3} maxLength={800} value={draft.impact} onChange={(e) => set({ impact: e.target.value })} />
              <Rows<Metric>
                label="أرقام قبل العمل وبعده" items={draft.metrics} add="أضف رقماً" onChange={(metrics) => set({ metrics })}
                make={() => ({ label: '', before: 0, after: 0, unit: '' })}
                render={(m, patch, i) => (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <TextField id={`m-l-${i}`} label="ماذا يقيس" placeholder="طلبات الواتساب أسبوعياً" maxLength={50} value={m.label} onChange={(e) => patch({ label: e.target.value })} />
                      <TextField id={`m-u-${i}`} label="الوحدة" optional placeholder="طلب" maxLength={15} value={m.unit} onChange={(e) => patch({ unit: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-2 gap-4"><NumberField label="قبل" value={m.before} onChange={(before) => patch({ before })} /><NumberField label="بعد" value={m.after} onChange={(after) => patch({ after })} /></div>
                  </>
                )}
              />
            </Panel>
            <Panel title="رأي العميل">
              <AreaField id="w-quote" label="كلام العميل" optional rows={2} maxLength={400} value={draft.quote} onChange={(e) => set({ quote: e.target.value })} />
              <TextField id="w-quoteby" label="من قاله" optional maxLength={80} value={draft.quoteBy} onChange={(e) => set({ quoteBy: e.target.value })} />
            </Panel>
            <Panel>
              <Switch label="يظهر في الموقع" checked={draft.active} onChange={(active) => set({ active })} />
              <Switch label="يظهر في الصفحة الرئيسية" checked={draft.featured} onChange={(featured) => set({ featured })} />
              <Switch label="عمل نموذجي" hint="ينبّه الزائر أن العمل للتوضيح وليس لعميل حقيقي. أطفئه عندما تضع عملاً حقيقياً." checked={draft.sample} onChange={(sample) => set({ sample })} />
            </Panel>
          </div>
        )}
      </Sheet>
    </>
  );
}
