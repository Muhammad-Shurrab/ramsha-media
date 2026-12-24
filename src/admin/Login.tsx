import { CopyIcon, SignInIcon } from '@phosphor-icons/react';
import { type FormEvent, useState } from 'react';
import { Link } from 'react-router';
import { TextField } from '@/components/fields';
import { LogoMark, LogoWord } from '@/components/Logo';
import type { AdminBackend, AdminUser } from '@/data/backend';
import { isDemo } from '@/data/config';
import { emailError } from '@/lib/validation';

function NotAdmin({ backend, user }: { backend: AdminBackend; user: AdminUser }) {
  const [copied, setCopied] = useState(false);
  return (
    <>
      <h1 className="text-2xl">هذا الحساب ليس حساب إدارة</h1>
      <p className="mt-2 text-ink-2">دخلت باسم <span dir="ltr">{user.email}</span>. لتفعيله: افتح Firestore، أنشئ مجموعة <b dir="ltr">admins</b> وأضف فيها مستنداً رقمه الرقم التالي، ثم حدّث الصفحة.</p>
      <div className="mt-5 flex items-center gap-2 rounded-xl bg-mist p-2 ps-4">
        <code className="min-w-0 flex-1 text-[0.95rem] break-all" dir="ltr">{user.uid}</code>
        <button type="button" className="btn btn-quiet btn-sm" onClick={() => navigator.clipboard.writeText(user.uid).then(() => setCopied(true), () => {})}><CopyIcon size={18} aria-hidden="true" />{copied ? 'نُسخ' : 'انسخ'}</button>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>حدّث الصفحة</button>
        <button type="button" className="btn btn-quiet" onClick={() => void backend.signOut()}>اخرج من الحساب</button>
      </div>
    </>
  );
}

function SignIn({ backend }: { backend: AdminBackend }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const attempt = async (task: () => Promise<void>, done = '') => {
    setBusy(true);
    setNotice('');
    try {
      await task();
      setNotice(done);
    } catch (e) {
      setErrors({ form: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };
  const emailProblem = () => (email.trim() ? emailError(email) : 'اكتب بريد حساب الإدارة.');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = { email: emailProblem() || undefined, password: password ? undefined : 'اكتب كلمة المرور.' };
    setErrors(found);
    if (!found.email && !found.password) void attempt(() => backend.signIn(email.trim(), password));
  };
  const reset = () => {
    const problem = emailProblem();
    setErrors({ email: problem || undefined });
    if (!problem) void attempt(() => backend.resetPassword(email.trim()), 'إذا كان البريد مسجلاً فستصلك رسالة لتغيير كلمة المرور.');
  };

  if (isDemo) {
    return (
      <>
        <h1 className="text-2xl">لوحة التحكم</h1>
        <p className="mt-2 text-ink-2">الموقع يعمل الآن كنسخة تجريبية. كل تعديل يُحفظ في هذا المتصفح فقط، وبعد ربط Firebase يصبح الدخول ببريد وكلمة مرور.</p>
        <button type="button" className="btn btn-primary mt-6 w-full" onClick={() => void attempt(() => backend.signIn('', ''))}><SignInIcon size={20} weight="bold" aria-hidden="true" />ادخل وجرّب اللوحة</button>
      </>
    );
  }
  return (
    <form noValidate onSubmit={submit}>
      <h1 className="text-2xl">دخول الإدارة</h1>
      <div className="mt-6 grid gap-5">
        <TextField id="email" label="البريد الإلكتروني" type="email" autoComplete="username" dir="ltr" value={email} error={errors.email} onChange={(e) => setEmail(e.target.value)} />
        <TextField id="password" label="كلمة المرور" type="password" autoComplete="current-password" dir="ltr" value={password} error={errors.password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      {errors.form && <p role="alert" className="mt-5 rounded-xl bg-[#fdecea] px-4 py-3 font-semibold text-danger">{errors.form}</p>}
      {notice && <p role="status" className="mt-5 rounded-xl bg-mist px-4 py-3 font-semibold text-good">{notice}</p>}
      <button type="submit" className="btn btn-primary mt-6 w-full" disabled={busy}>{busy ? 'لحظة من فضلك' : 'ادخل'}</button>
      <button type="button" className="mt-3 min-h-11 w-full font-semibold text-ink-2 hover:text-ink" disabled={busy} onClick={reset}>نسيت كلمة المرور</button>
    </form>
  );
}

export function Gate({ backend, user }: { backend: AdminBackend; user: AdminUser | null }) {
  return (
    <main className="wrap grid min-h-dvh place-items-center py-10">
      <div className="w-full max-w-[27rem]">
        <span className="mb-7 flex items-center justify-center gap-3"><LogoMark className="size-12" /><LogoWord className="h-9 w-auto" /></span>
        <div className="rounded-3xl bg-white p-7 shadow-lift ring-1 ring-line sm:p-9">{user ? <NotAdmin backend={backend} user={user} /> : <SignIn backend={backend} />}</div>
        <p className="mt-5 text-center"><Link to="/" className="inline-flex min-h-11 items-center font-semibold text-ink-2 hover:text-ink">العودة إلى الموقع</Link></p>
      </div>
    </main>
  );
}
