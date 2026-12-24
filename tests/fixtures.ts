import { emptyForm, type OrderForm } from '@/lib/order';
import type { Order } from '@/lib/types';

export const filledForm: OrderForm = {
  ...emptyForm,
  kind: 'services',
  qty: { video: 2, carousel: 1 },
  business: 'مقهى الاختبار',
  sector: 'مقهى',
  goals: ['رسائل وحجوزات أكثر'],
  platforms: ['إنستغرام'],
  assets: ['شعار'],
  description: 'نحتاج محتوى للافتتاح',
  deadline: '2027-01-15',
  answers: { 'video-type': 'ريلز قصير', 'video-footage': 'جاهزة', 'car-topic': 'أنواع القهوة', 'car-content': 'جاهز' },
  name: 'سارة أحمد',
  phone: '00970 59 123 4567',
  email: 'sara@mail.test',
  city: 'نابلس',
  payMethod: 'تحويل بنكي',
};

export const savedOrder = (patch: Partial<Order> = {}): Order => ({
  id: 'o1', ref: 'RM-ABC234', createdAt: Date.UTC(2026, 11, 1), kind: 'services', packageId: '', packageName: '',
  lines: [{ id: 'video', name: 'مونتاج فيديو وريلز', qty: 2, price: 25 }], total: 50, priceFrom: true, currency: '$', depositPercent: 50,
  business: 'مقهى الاختبار', sector: '', goals: [], platforms: [], assets: [], description: '', links: '', deadline: '', answers: [],
  name: 'سارة أحمد', phone: '970591234567', email: '', city: '', channel: 'واتساب', payMethod: '', status: 'new', payment: 'unpaid', agreedPrice: 0, adminNote: '',
  ...patch,
});
