import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { useRef } from 'react';
import { useSite } from '@/data/SiteProvider';
import { Words } from './Reveal';

/** The order's four stages on one timeline. The playhead follows the scroll. */
export function Process() {
  const { settings } = useSite();
  const calm = useReducedMotion();
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 82%', 'end 60%'] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  const first = settings.depositPercent;
  const steps = [
    { title: 'احكِ لنا ماذا تريد', text: 'املأ الاستبيان أو أجب عن نفس الأسئلة على الواتساب. تأخذ منك دقائق قليلة.' },
    { title: 'نتفق ونبدأ', text: 'نراجع طلبك معك ونثبّت التفاصيل والسعر، ثم تدفع الدفعة الأولى.', pay: first },
    { title: 'ننفّذ وتراجع معنا', text: 'نرسل لك نسخة أولى، تكتب ملاحظاتك، ونعدّل عليها.' },
    { title: 'تستلم ملفاتك', text: 'نسلمك العمل جاهزاً للنشر، وتدفع الدفعة الثانية عند الاستلام.', pay: 100 - first },
  ];
  return (
    <section className="section" aria-labelledby="process-title">
      <div className="wrap">
        <Words id="process-title" text="أربع خطوات من الفكرة إلى التسليم" className="h-section max-w-[16ch]" />
        <ol ref={ref} className="relative mt-12 grid gap-y-10 ps-10 lg:mt-16 lg:grid-cols-4 lg:gap-x-8 lg:ps-0 lg:pt-14">
          <span aria-hidden="true" className="absolute inset-y-0 right-[7px] w-1 rounded-full bg-[#d3e3e5] lg:inset-x-0 lg:inset-y-auto lg:top-2 lg:h-1 lg:w-auto" />
          <motion.span aria-hidden="true" className="absolute inset-y-0 right-[7px] w-1 origin-top rounded-full bg-coral lg:hidden" style={{ scaleY: calm ? 1 : progress }} />
          <motion.span aria-hidden="true" className="absolute inset-x-0 top-2 hidden h-1 origin-right rounded-full bg-coral lg:block" style={{ scaleX: calm ? 1 : progress }} />
          {steps.map((step) => (
            <li key={step.title} className="relative">
              <span aria-hidden="true" className="absolute top-2 -right-10 size-[18px] rounded-[5px] border-4 border-paper bg-ink lg:-top-[3.4rem] lg:right-0" />
              <h3 className="h-card">{step.title}</h3>
              <p className="mt-2 max-w-[36ch] text-ink-2">{step.text}</p>
              {step.pay ? <p className="mt-4 inline-flex items-baseline gap-2 rounded-xl bg-white px-4 py-2 font-semibold ring-1 ring-line">ادفع <span className="num text-xl font-extrabold">{step.pay}%</span></p> : null}
            </li>
          ))}
        </ol>
        {settings.payMethods.length > 0 && <p className="mt-12 text-ink-2">طرق الدفع: {settings.payMethods.join('، ')}. {settings.payNote}</p>}
      </div>
    </section>
  );
}
