import { CheckCircleIcon, WarningCircleIcon } from '@phosphor-icons/react';
import { type ComponentType, createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { type AdminBackend, type AdminUser, getAdminBackend } from '@/data/backend';
import { useSite } from '@/data/SiteProvider';
import type { Order, SiteContent } from '@/lib/types';

type AdminContent = SiteContent & { seeded: boolean };

interface ConfirmOptions {
  title: string;
  text: string;
  action: string;
}

interface AdminState {
  backend: AdminBackend;
  user: AdminUser;
  content: AdminContent;
  orders: Order[];
  ordersError: boolean;
  /** Runs a change, reloads the content, and reports how it went. Resolves to false when it failed. */
  run: (task: () => Promise<unknown>, done: string, reload?: boolean) => Promise<boolean>;
  toast: (text: string, bad?: boolean) => void;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const AdminContext = createContext<AdminState | null>(null);

export function useAdmin(): AdminState {
  const admin = useContext(AdminContext);
  if (!admin) throw new Error('useAdmin must be used inside AdminProvider');
  return admin;
}

const message = (e: unknown) => {
  const { code, message: text } = e as { code?: string; message?: string };
  if (code === 'permission-denied') return 'لا تملك صلاحية لهذا التعديل. تأكد من قواعد Firestore وحساب الإدارة.';
  if (code === 'unavailable') return 'لا يوجد اتصال بالخادم. تأكد من الإنترنت وحاول مرة أخرى.';
  return text && /[\u0600-\u06FF]/.test(text) ? text : 'لم يُحفظ التغيير. حاول مرة أخرى.';
};

interface Toast {
  id: number;
  text: string;
  bad: boolean;
}

interface AdminProviderProps {
  /** Shown when nobody is signed in, or the account is not an admin. */
  gate: ComponentType<{ backend: AdminBackend; user: AdminUser | null }>;
  children: ReactNode;
}

export function AdminProvider({ gate: Gate, children }: AdminProviderProps) {
  const { refresh } = useSite();
  const [backend, setBackend] = useState<AdminBackend | null>(null);
  const [user, setUser] = useState<AdminUser | null | undefined>(undefined);
  const [content, setContent] = useState<AdminContent | null>(null);
  const [failed, setFailed] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersError, setOrdersError] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [question, setQuestion] = useState<ConfirmOptions | null>(null);
  const toastBox = useRef<HTMLDivElement>(null);
  const answer = useRef<(yes: boolean) => void>(() => {});
  const dialog = useRef<HTMLDialogElement>(null);
  const known = useRef<Set<string> | null>(null);

  const toast = useCallback((text: string, bad = false) => {
    const id = Date.now() + Math.random();
    setToasts((all) => [...all.filter((t) => bad || !t.bad).slice(-2), { id, text, bad }]);
    setTimeout(() => setToasts((all) => all.filter((t) => t.id !== id)), bad ? 7000 : 3500);
  }, []);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let live = true;
    getAdminBackend().then((b) => {
      if (!live) return;
      setBackend(b);
      stop = b.onUser(setUser);
    }, () => setFailed(true));
    return () => {
      live = false;
      stop?.();
    };
  }, []);

  // Re-opened for each toast so it sits above a side sheet, which lives in the browser's top layer.
  useEffect(() => {
    const box = toastBox.current;
    if (!box) return;
    if (box.matches(':popover-open')) box.hidePopover();
    if (toasts.length) box.showPopover();
  }, [toasts]);

  const isAdmin = Boolean(user?.isAdmin);
  useEffect(() => {
    if (!backend || !isAdmin) return;
    let live = true;
    setFailed(false);
    backend.loadAll().then((c) => live && setContent(c), () => live && setFailed(true));
    known.current = null;
    const stop = backend.onOrders((next) => {
      const seen = known.current;
      if (seen) for (const o of next) if (!seen.has(o.id)) toast(`طلب جديد من ${o.name}`);
      known.current = new Set(next.map((o) => o.id));
      setOrders(next);
      setOrdersError(false);
    }, () => setOrdersError(true));
    return () => {
      live = false;
      stop();
    };
  }, [backend, isAdmin, toast]);

  const run = useCallback<AdminState['run']>(async (task, done, reload = true) => {
    try {
      await task();
      if (reload && backend) {
        setContent(await backend.loadAll());
        // The public pages of this same tab should show the change too.
        refresh().catch(() => {});
      }
      toast(done);
      return true;
    } catch (e) {
      console.error(e);
      toast(message(e), true);
      return false;
    }
  }, [backend, refresh, toast]);

  const confirm = useCallback((options: ConfirmOptions) => {
    setQuestion(options);
    dialog.current?.showModal();
    return new Promise<boolean>((resolve) => {
      answer.current = resolve;
    });
  }, []);

  const value = useMemo(
    () => (backend && user && content ? { backend, user, content, orders, ordersError, run, toast, confirm } : null),
    [backend, user, content, orders, ordersError, run, toast, confirm],
  );

  let body: ReactNode;
  if (failed) {
    body = (
      <main className="wrap grid min-h-dvh place-content-center justify-items-center gap-4 text-center">
        <h1 className="text-2xl">تعذّر تحميل لوحة التحكم</h1>
        <p className="text-ink-2">تأكد من الإنترنت ومن مفاتيح Firebase في ملف <span dir="ltr">.env</span>، ثم حدّث الصفحة.</p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>حدّث الصفحة</button>
      </main>
    );
  } else if (!backend || user === undefined || (isAdmin && !value)) body = <div className="grid min-h-dvh place-items-center" role="status">جاري التحميل</div>;
  else if (!isAdmin) body = <Gate backend={backend} user={user} />;
  else body = children;

  return (
    <AdminContext value={value}>
      {body}
      <dialog
        ref={dialog} aria-labelledby="confirm-title" className="popup m-auto w-[min(27rem,calc(100vw-2.5rem))] rounded-3xl bg-white p-7 text-ink"
        onClose={() => { answer.current(dialog.current?.returnValue === 'yes'); if (dialog.current) dialog.current.returnValue = ''; }}
      >
        <form method="dialog">
          <h2 id="confirm-title" className="text-xl">{question?.title}</h2>
          <p className="mt-2 text-ink-2">{question?.text}</p>
          <div className="mt-6 flex justify-end gap-3">
            <button value="no" className="btn btn-quiet btn-sm">إلغاء</button>
            <button value="yes" className="btn btn-danger btn-sm">{question?.action}</button>
          </div>
        </form>
      </dialog>
      <div ref={toastBox} popover="manual" className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <p key={t.id} className={`toast flex items-center gap-2.5 rounded-xl px-5 py-3 font-semibold text-white shadow-lift ${t.bad ? 'bg-danger' : 'bg-ink'}`}>
            {t.bad ? <WarningCircleIcon size={22} weight="fill" aria-hidden="true" /> : <CheckCircleIcon size={22} weight="fill" aria-hidden="true" />}{t.text}
          </p>
        ))}
      </div>
    </AdminContext>
  );
}
