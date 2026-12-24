import { ArrowDownIcon, ArrowUpIcon, PlusIcon, TrashIcon, UploadSimpleIcon, XIcon } from '@phosphor-icons/react';
import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { AreaField, TextField } from '@/components/fields';
import { MediaImage } from '@/components/MediaImage';
import { latinDigits } from '@/lib/validation';
import { useAdmin } from './context';
import { compressImage } from './image';

export function AdminTitle({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-[1.75rem] font-extrabold">{title}</h1>{text && <p className="mt-1 max-w-[65ch] text-ink-2">{text}</p>}</div>
      {children && <div className="flex flex-wrap gap-2.5">{children}</div>}
    </div>
  );
}

export function Panel({ title, text, children, id }: { title?: string; text?: string; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="rounded-3xl bg-white p-5 ring-1 ring-line sm:p-7">
      {title && <h2 className="text-xl">{title}</h2>}
      {text && <p className="mt-1 max-w-[65ch] text-[0.975rem] text-ink-2">{text}</p>}
      <div className={title ? 'mt-5 grid gap-5' : 'grid gap-5'}>{children}</div>
    </section>
  );
}

export function Switch({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (value: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-5">
      <div><p id={id} className="font-semibold">{label}</p>{hint && <p className="text-[0.95rem] text-ink-2">{hint}</p>}</div>
      <button type="button" role="switch" aria-checked={checked} aria-labelledby={id} onClick={() => onChange(!checked)} className="-m-1.5 flex-none p-1.5">
        <span className={`flex h-8 w-14 items-center rounded-full p-1 transition-colors duration-200 ${checked ? 'bg-[#0a7f76]' : 'bg-[#8ea5ac]'}`}>
          <span className={`size-6 rounded-full bg-white transition-transform duration-200 ease-out ${checked ? '-translate-x-6' : ''}`} />
        </span>
      </button>
    </div>
  );
}

/** Keeps what is being typed as text, so "3." or an empty box never jumps to another number. */
export function NumberField({ label, value, onChange, hint, min = 0, max }: { label: string; value: number; onChange: (value: number) => void; hint?: string; min?: number; max?: number }) {
  const id = useId();
  const [text, setText] = useState(String(value));
  const parsed = Number(text || 0);
  useEffect(() => {
    if (parsed !== value) setText(String(value));
  }, [value]); // eslint-disable-line react/exhaustive-deps -- only an outside change should rewrite the box
  return (
    <TextField
      id={id} label={label} hint={hint} inputMode="decimal" dir="ltr" className="text-right" value={text}
      onChange={(e) => {
        const next = latinDigits(e.target.value).replace('٫', '.').replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1');
        setText(next);
        onChange(Math.min(max ?? Number.MAX_SAFE_INTEGER, Math.max(min, Number(next) || 0)));
      }}
      onBlur={() => setText(String(value))}
    />
  );
}

/** A list of short lines, edited as one text box with a line each. */
export function LinesField({ label, value, onChange, hint = 'كل سطر بند منفصل' }: { label: string; value: string[]; onChange: (value: string[]) => void; hint?: string }) {
  const id = useId();
  const [text, setText] = useState(value.join('\n'));
  return <AreaField id={id} label={label} hint={hint} rows={Math.max(3, value.length + 1)} value={text} onChange={(e) => { setText(e.target.value); onChange(e.target.value.split('\n').map((l) => l.trim()).filter(Boolean)); }} />;
}

/** Rows that can be added and removed: metrics, questions, FAQ entries. */
export function Rows<T>({ label, items, onChange, make, add, render }: { label: string; items: T[]; onChange: (items: T[]) => void; make: () => T; add: string; render: (item: T, set: (patch: Partial<T>) => void, index: number) => ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 font-semibold">{label}</legend>
      <div className="grid gap-4">
        {items.map((item, i) => (
          // Rows have no id of their own and are only appended or removed.
          <div key={i} className="grid gap-4 rounded-2xl bg-mist p-4">
            {render(item, (patch) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x))), i)}
            <button type="button" className="btn btn-danger btn-sm justify-self-start" onClick={() => onChange(items.filter((_, j) => j !== i))}><TrashIcon size={18} aria-hidden="true" />احذف</button>
          </div>
        ))}
        <button type="button" className="btn btn-quiet btn-sm justify-self-start" onClick={() => onChange([...items, make()])}><PlusIcon size={18} weight="bold" aria-hidden="true" />{add}</button>
      </div>
    </fieldset>
  );
}

export function ImageField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const { backend, toast } = useAdmin();
  const id = useId();
  const [busy, setBusy] = useState(false);
  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      onChange(await backend.uploadImage(await compressImage(file)));
    } catch (e) {
      toast(e instanceof Error && /[\u0600-\u06FF]/.test(e.message) ? e.message : 'لم تُرفع الصورة. حاول مرة أخرى.', true);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div>
      <p className="mb-1.5 font-semibold">{label}</p>
      {value && <div className="mb-3 aspect-[4/3] w-full max-w-64 overflow-hidden rounded-xl"><MediaImage src={value} alt={label} /></div>}
      <div className="flex flex-wrap items-center gap-2.5">
        <label className="btn btn-quiet btn-sm cursor-pointer has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-coral">
          <UploadSimpleIcon size={18} aria-hidden="true" />{busy ? 'جاري الرفع' : value ? 'بدّل الصورة' : 'ارفع صورة'}
          <input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        {value && <button type="button" className="btn btn-danger btn-sm" onClick={() => onChange('')}>احذف الصورة</button>}
      </div>
      <div className="mt-3"><TextField id={id} label="أو ألصق رابط صورة" dir="ltr" className="text-right" placeholder="https://" value={value.startsWith('media:') ? '' : value} onChange={(e) => onChange(e.target.value.trim())} /></div>
    </div>
  );
}

export function MoveButtons({ index, count, name, onMove }: { index: number; count: number; name: string; onMove: (to: number) => void }) {
  const cls = 'grid size-11 place-items-center rounded-xl transition-colors hover:bg-mist disabled:opacity-30';
  return (
    <div className="flex">
      <button type="button" className={cls} disabled={index === 0} onClick={() => onMove(index - 1)} aria-label={`قدّم ${name}`}><ArrowUpIcon size={18} weight="bold" aria-hidden="true" /></button>
      <button type="button" className={cls} disabled={index === count - 1} onClick={() => onMove(index + 1)} aria-label={`أخّر ${name}`}><ArrowDownIcon size={18} weight="bold" aria-hidden="true" /></button>
    </div>
  );
}

interface SheetProps {
  title: string;
  open: boolean;
  dirty?: boolean;
  onClose: () => void;
  /** What still blocks saving, or an empty string. */
  check?: () => string;
  /** Resolves to true when saved, which closes the sheet. */
  onSave?: () => Promise<boolean>;
  children: ReactNode;
}

/** Side panel for editing one item. Asks before throwing away unsaved work. */
export function Sheet({ title, open, dirty = false, onClose, check, onSave, children }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const { confirm } = useAdmin();
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);
  const [failed, setFailed] = useState(false);
  // Once a save was refused, the reason updates as the owner fixes it.
  const problem = failed ? 'لم يُحفظ التغيير. حاول مرة أخرى.' : tried ? (check?.() ?? '') : '';
  useEffect(() => {
    if (open) { setTried(false); setFailed(false); }
    if (open && !ref.current?.open) ref.current?.showModal();
    if (!open && ref.current?.open) ref.current.close();
  }, [open]);
  const leave = async () => {
    if (!dirty || (await confirm({ title: 'تجاهل التعديلات؟', text: 'عندك تعديلات لم تُحفظ. إذا أغلقت الآن ستضيع.', action: 'تجاهلها' }))) onClose();
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!onSave || saving) return;
    setTried(true);
    setFailed(false);
    if (check?.()) return;
    setSaving(true);
    if (await onSave()) onClose();
    else setFailed(true);
    setSaving(false);
  };
  return (
    <dialog ref={ref} aria-label={title} data-native-scroll onCancel={(e) => { if (e.target !== ref.current) return; e.preventDefault(); void leave(); }} onClose={(e) => { if (e.target === ref.current && open) onClose(); }} className="sheet fixed inset-y-0 left-0 m-0 ms-auto h-dvh w-full max-w-[44rem] bg-paper text-ink">
      <form noValidate onSubmit={submit} className="flex h-full flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-line bg-white px-5 py-3.5 sm:px-7">
          <h2 className="text-xl">{title}</h2>
          <button type="button" onClick={() => void leave()} aria-label="أغلق" className="grid size-11 place-items-center rounded-xl transition-colors hover:bg-mist"><XIcon size={22} weight="bold" aria-hidden="true" /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-7"><div className="grid gap-6">{children}</div></div>
        {onSave && (
          <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-line bg-white px-5 py-3.5 sm:px-7">
            {problem && <p role="alert" className="me-auto font-semibold text-danger">{problem}</p>}
            <button type="button" className="btn btn-quiet btn-sm" onClick={() => void leave()}>إلغاء</button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>{saving ? 'جاري الحفظ' : 'احفظ'}</button>
          </footer>
        )}
      </form>
    </dialog>
  );
}

/** Draft state for one item in a sheet. `session` changes per opening, so text boxes start fresh. */
export function useEditor<T>() {
  const [draft, setDraft] = useState<T | null>(null);
  const [original, setOriginal] = useState('');
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(0);
  return {
    draft, open, session,
    dirty: open && JSON.stringify(draft) !== original,
    edit: (item: T) => {
      setDraft(item);
      setOriginal(JSON.stringify(item));
      setSession((s) => s + 1);
      setOpen(true);
    },
    set: (patch: Partial<T>) => setDraft((d) => (d ? { ...d, ...patch } : d)),
    close: () => setOpen(false),
  };
}

/** Moves an item and renumbers the list, returning only the items whose place changed. */
export function moved<T extends { order: number }>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next.map((item, i) => ({ ...item, order: i + 1 })).filter((item) => !list.some((x) => x.order === item.order && JSON.stringify(x) === JSON.stringify(item)));
}

export function Empty({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return <div className="grid justify-items-center gap-2 rounded-3xl bg-white px-6 py-14 text-center ring-1 ring-line"><h2 className="text-xl">{title}</h2><p className="max-w-[48ch] text-ink-2">{text}</p>{children && <div className="mt-4">{children}</div>}</div>;
}
