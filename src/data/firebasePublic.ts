import { addDoc, collection, connectFirestoreEmulator, doc, getDoc, getDocs, getFirestore, query, serverTimestamp, where } from 'firebase/firestore/lite';
import { seedContent } from '@/lib/seed';
import type { Settings } from '@/lib/types';
import type { PublicBackend } from './backend';
import { useEmulators } from './config';
import { app, appReady } from './firebaseApp';
import { byOrder, packOrder, toPackage, toProject, toService, toSettings } from './normalize';

const db = getFirestore(app);
if (useEmulators) connectFirestoreEmulator(db, '127.0.0.1', 8181);

async function activeDocs(name: string) {
  const snap = await getDocs(query(collection(db, name), where('active', '==', true)));
  return snap.docs.map((d) => ({ ...d.data(), id: d.id }));
}

export const firebasePublic: PublicBackend = {
  async load() {
    await appReady;
    const [settings, services, packages, projects] = await Promise.all([
      getDoc(doc(db, 'settings', 'site')),
      activeDocs('services'),
      activeDocs('packages'),
      activeDocs('projects'),
    ]);
    // A new Firebase project is empty until the owner presses "fill starting content" in the admin.
    if (!settings.exists()) return seedContent;
    return {
      settings: toSettings(settings.data() as Partial<Settings>),
      services: byOrder(services.map(toService)),
      packages: byOrder(packages.map(toPackage)),
      projects: byOrder(projects.map(toProject)),
    };
  },
  async createOrder(draft) {
    await appReady;
    await addDoc(collection(db, 'orders'), { ...packOrder(draft), createdAt: serverTimestamp() });
  },
  async getMedia(id) {
    await appReady;
    const snap = await getDoc(doc(db, 'media', id));
    return snap.exists() ? String(snap.data().url ?? '') : '';
  },
};
