import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { addDoc, collection, deleteDoc, doc, type Firestore, getDoc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { packOrder } from '@/data/normalize';
import { buildOrder, emptyForm, LIMITS, type OrderForm } from '@/lib/order';
import { seedContent } from '@/lib/seed';
import { makeRef } from '@/lib/validation';
import { filledForm } from './fixtures';

let env: RulesTestEnvironment;
let visitor: Firestore;
let admin: Firestore;
let stranger: Firestore;

beforeAll(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-ramsha', firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8181 } });
});
afterAll(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  const as = (uid?: string) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore() as unknown as Firestore;
  visitor = as();
  admin = as('owner');
  stranger = as('someone');
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore() as unknown as Firestore;
    await setDoc(doc(db, 'admins', 'owner'), { name: 'owner' });
    await setDoc(doc(db, 'settings', 'site'), seedContent.settings);
    await setDoc(doc(db, 'packages', 'shown'), { name: 'a', active: true });
    await setDoc(doc(db, 'packages', 'hidden'), { name: 'b', active: false });
    await setDoc(doc(db, 'media', 'pic'), { url: 'data:image/webp;base64,AAAA' });
    await setDoc(doc(db, 'orders', 'old'), order());
  });
});

/** Exactly what the website sends, built by the website's own code. */
const order = (form: OrderForm = filledForm, patch: Record<string, unknown> = {}) => {
  return { ...packOrder(buildOrder(form, seedContent, seedContent.settings, makeRef())), createdAt: serverTimestamp(), ...patch };
};
const send = (data: Record<string, unknown>) => addDoc(collection(visitor, 'orders'), data);

describe('orders from visitors', () => {
  it('accepts every kind of order the form can build', async () => {
    await assertSucceeds(send(order()));
    await assertSucceeds(send(order({ ...filledForm, kind: 'package', packageId: seedContent.packages[0].id })));
    await assertSucceeds(send(order({ ...emptyForm, kind: 'unsure', business: 'متجر', name: 'ليلى', phone: '962791234567' })));
  });
  it('accepts the longest text the form allows, and all services at once', async () => {
    const long = (n: number) => 'ش'.repeat(n + 50);
    const all = seedContent.services;
    await assertSucceeds(send(order({
      ...filledForm, qty: Object.fromEntries(all.map((s) => [s.id, 99])), business: long(LIMITS.business), sector: long(LIMITS.sector), description: long(LIMITS.description),
      links: long(LIMITS.links), name: long(LIMITS.name), city: long(LIMITS.city),
      answers: Object.fromEntries(all.flatMap((s) => s.questions).map((q) => [q.id, long(LIMITS.answer)])),
    })));
  });
  it.each<[string, Record<string, unknown>]>([
    ['a paid status', { payment: 'paid' }],
    ['a later stage', { status: 'delivered' }],
    ['an extra field', { isAdmin: true }],
    ['an agreed price', { agreedPrice: 1 }],
    ['a back-dated time', { createdAt: new Date(2020, 1, 1) }],
    ['a huge description', { description: 'x'.repeat(2001) }],
    ['a list used as storage', { goals: ['x'.repeat(5000)] }],
    ['too many answers', { answers: Array.from({ length: 61 }, () => 'q\na') }],
    ['objects inside a list', { answers: [{ q: 1 }] }],
    ['a negative total', { total: -5 }],
    ['objects as order lines', { lines: [{ id: 'a', name: 'a', qty: 1, price: 1 }] }],
    ['too many order lines', { lines: Array.from({ length: 11 }, () => 'a\n1\n1\na') }],
    ['one enormous order line', { lines: ['x'.repeat(3001)] }],
    ['a phone that is not a number', { phone: 'javascript:1' }],
    ['no name', { name: '' }],
    ['a bad reference', { ref: 'hello' }],
  ])('refuses %s', async (_name, patch) => {
    await assertFails(send(order(filledForm, patch)));
  });
  it('refuses a missing field', async () => {
    const { phone: _phone, ...rest } = order();
    await assertFails(send(rest));
  });
  it('refuses orders while the owner has them switched off', async () => {
    await setDoc(doc(admin, 'settings', 'site'), { ...seedContent.settings, acceptOrders: false });
    await assertFails(send(order()));
  });
  it('keeps orders private and unchangeable for everyone but admins', async () => {
    for (const db of [visitor, stranger]) {
      await assertFails(getDoc(doc(db, 'orders', 'old')));
      await assertFails(getDocs(collection(db, 'orders')));
      await assertFails(updateDoc(doc(db, 'orders', 'old'), { status: 'delivered' }));
      await assertFails(deleteDoc(doc(db, 'orders', 'old')));
    }
  });
});

describe('site content', () => {
  it('shows active items only', async () => {
    await assertSucceeds(getDoc(doc(visitor, 'settings', 'site')));
    await assertSucceeds(getDocs(query(collection(visitor, 'packages'), where('active', '==', true))));
    await assertFails(getDocs(collection(visitor, 'packages')));
    await assertFails(getDoc(doc(visitor, 'packages', 'hidden')));
  });
  it('lets nobody but an admin write', async () => {
    for (const db of [visitor, stranger]) {
      await assertFails(setDoc(doc(db, 'settings', 'site'), { brandName: 'x' }));
      await assertFails(setDoc(doc(db, 'services', 's'), { active: true }));
      await assertFails(updateDoc(doc(db, 'packages', 'shown'), { price: 1 }));
      await assertFails(deleteDoc(doc(db, 'projects', 'p')));
      await assertFails(setDoc(doc(db, 'media', 'x'), { url: 'data:image/webp;base64,AAAA' }));
    }
  });
  it('serves images one by one, not as a list', async () => {
    await assertSucceeds(getDoc(doc(visitor, 'media', 'pic')));
    await assertFails(getDocs(collection(visitor, 'media')));
  });
  it('allows nothing outside the known collections', async () => {
    await assertFails(getDoc(doc(admin, 'other', 'x')));
    await assertFails(setDoc(doc(visitor, 'other', 'x'), { a: 1 }));
  });
});

describe('admins', () => {
  it('cannot be created from the app, not even by an admin', async () => {
    await assertFails(setDoc(doc(stranger, 'admins', 'someone'), { a: 1 }));
    await assertFails(setDoc(doc(admin, 'admins', 'someone'), { a: 1 }));
    await assertSucceeds(getDoc(doc(admin, 'admins', 'owner')));
    await assertSucceeds(getDoc(doc(stranger, 'admins', 'someone')));
    await assertFails(getDoc(doc(stranger, 'admins', 'owner')));
  });
  it('manage content and orders', async () => {
    await assertSucceeds(getDocs(collection(admin, 'packages')));
    await assertSucceeds(setDoc(doc(admin, 'packages', 'new'), { name: 'c', active: false }));
    await assertSucceeds(deleteDoc(doc(admin, 'packages', 'new')));
    await assertSucceeds(setDoc(doc(admin, 'settings', 'site'), seedContent.settings));
    await assertSucceeds(setDoc(doc(admin, 'media', 'n'), { url: 'data:image/webp;base64,AAAA', createdAt: serverTimestamp() }));
    await assertFails(setDoc(doc(admin, 'media', 'n'), { url: 'data:text/html;base64,AAAA' }));
    await assertSucceeds(getDocs(query(collection(admin, 'orders'), orderBy('createdAt', 'desc'), limit(500))));
    await assertSucceeds(updateDoc(doc(admin, 'orders', 'old'), { status: 'contacted', payment: 'deposit', agreedPrice: 90, adminNote: 'x' }));
    await assertFails(updateDoc(doc(admin, 'orders', 'old'), { phone: '970000000000' }));
    await assertSucceeds(deleteDoc(doc(admin, 'orders', 'old')));
  });
});
