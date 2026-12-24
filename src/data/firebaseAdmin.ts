import {
  connectAuthEmulator, EmailAuthProvider, getAuth, onAuthStateChanged, reauthenticateWithCredential, sendPasswordResetEmail,
  signInWithEmailAndPassword, signOut, updatePassword,
} from 'firebase/auth';
import {
  collection, connectFirestoreEmulator, deleteDoc, doc, getDoc, getDocs, getFirestore, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc,
  type Timestamp, updateDoc, writeBatch,
} from 'firebase/firestore';
import { seedContent } from '@/lib/seed';
import type { CollectionName, Settings } from '@/lib/types';
import { makeId } from '@/lib/validation';
import type { AdminBackend } from './backend';
import { useEmulators, useStorage } from './config';
import { app, appReady } from './firebaseApp';
import { byOrder, toOrder, toPackage, toProject, toService, toSettings } from './normalize';

const db = getFirestore(app);
const auth = getAuth(app);
if (useEmulators) {
  connectFirestoreEmulator(db, '127.0.0.1', 8181);
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
}

async function docs(name: CollectionName) {
  const snap = await getDocs(collection(db, name));
  return snap.docs.map((d) => ({ ...d.data(), id: d.id }));
}

const AUTH_ERRORS: Record<string, string> = {
  'auth/invalid-credential': 'البريد أو كلمة المرور غير صحيحة.',
  'auth/wrong-password': 'البريد أو كلمة المرور غير صحيحة.',
  'auth/user-not-found': 'البريد أو كلمة المرور غير صحيحة.',
  'auth/invalid-email': 'صيغة البريد غير صحيحة.',
  'auth/too-many-requests': 'محاولات كثيرة. انتظر دقائق ثم جرّب مرة أخرى.',
  'auth/network-request-failed': 'لا يوجد اتصال بالإنترنت.',
  'auth/weak-password': 'كلمة المرور ضعيفة. استخدم 8 أحرف على الأقل.',
  'auth/user-disabled': 'هذا الحساب موقوف من Firebase.',
};

async function withArabicErrors<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    const code = (e as { code?: string }).code ?? '';
    throw new Error(AUTH_ERRORS[code] ?? `تعذر إكمال العملية (${code || 'خطأ غير معروف'}).`, { cause: e });
  }
}

export const firebaseAdmin: AdminBackend = {
  onUser(cb) {
    return onAuthStateChanged(auth, async (user) => {
      if (!user) return cb(null);
      await appReady;
      const isAdmin = await getDoc(doc(db, 'admins', user.uid)).then((s) => s.exists(), () => false);
      if (auth.currentUser?.uid === user.uid) cb({ uid: user.uid, email: user.email ?? '', isAdmin });
    });
  },
  signIn: (email, password) => withArabicErrors(async () => void (await signInWithEmailAndPassword(auth, email, password))),
  signOut: () => signOut(auth),
  resetPassword: (email) => withArabicErrors(() => sendPasswordResetEmail(auth, email)),
  changePassword: (current, next) =>
    withArabicErrors(async () => {
      const user = auth.currentUser;
      if (!user?.email) throw new Error('no user');
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, current));
      await updatePassword(user, next);
    }),
  async loadAll() {
    const [settings, services, packages, projects] = await Promise.all([
      getDoc(doc(db, 'settings', 'site')), docs('services'), docs('packages'), docs('projects'),
    ]);
    if (!settings.exists()) return { ...seedContent, seeded: false };
    return {
      settings: toSettings(settings.data() as Partial<Settings>),
      services: byOrder(services.map(toService)),
      packages: byOrder(packages.map(toPackage)),
      projects: byOrder(projects.map(toProject)),
      seeded: true,
    };
  },
  onOrders(cb, onError) {
    return onSnapshot(
      query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(500)),
      (snap) => cb(snap.docs.map((d) => {
        const data = d.data({ serverTimestamps: 'estimate' });
        return toOrder(d.id, data, (data.createdAt as Timestamp | null)?.toMillis() ?? Date.now());
      })),
      onError,
    );
  },
  saveSettings: (settings) => setDoc(doc(db, 'settings', 'site'), settings),
  saveItem: (name, item) => {
    const { id, ...data } = item;
    return setDoc(doc(db, name, id), data);
  },
  removeItem: (name, id) => deleteDoc(doc(db, name, id)),
  updateOrder: (id, patch) => updateDoc(doc(db, 'orders', id), patch),
  removeOrder: (id) => deleteDoc(doc(db, 'orders', id)),
  async uploadImage(blob) {
    const id = makeId();
    if (useStorage) {
      const { getDownloadURL, getStorage, ref, uploadBytes } = await import('firebase/storage');
      const target = ref(getStorage(app), `media/${id}`);
      await uploadBytes(target, blob, { contentType: blob.type, cacheControl: 'public,max-age=31536000,immutable' });
      return getDownloadURL(target);
    }
    const url = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('تعذرت قراءة الصورة.'));
      reader.readAsDataURL(blob);
    });
    await setDoc(doc(db, 'media', id), { url, createdAt: serverTimestamp() });
    return `media:${id}`;
  },
  async seed(content) {
    const batch = writeBatch(db);
    for (const name of ['services', 'packages', 'projects'] as const) {
      for (const { id, ...data } of content[name]) batch.set(doc(db, name, id), data);
    }
    batch.set(doc(db, 'settings', 'site'), content.settings);
    await batch.commit();
  },
};
