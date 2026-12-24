import type { ReactNode } from 'react';
import { Photo } from '@/components/Photo';
import type { ArtKey } from '@/lib/types';
import { AdCard, Avatar, Browser, Phone, Reel, Scene, SpanSlides } from './mock';

/**
 * Covers for the sample projects: the delivered work itself, staged with stock photographs
 * (sources in src/assets/photos/CREDITS.md). A project with its own cover image never uses these.
 * `art-*` classes move on hover (index.css). Every scene is drawn 32 × 24 em, so 4:3 boxes fit it
 * exactly and wider ones reveal what stands at its sides.
 */
const W = 32;
const H = 24;
const FULL = '(min-width: 1024px) 1300px, 100vw';

const at = (x: number, y = 0) => ({ position: 'absolute', left: `calc(50% + ${x}em)`, top: `calc(50% + ${y}em)`, translate: '-50% -50%' }) as const;

function Coffee() {
  return (
    <Scene w={W} h={H} back={<Photo name="cafe" sizes={FULL} className="absolute inset-0 size-full scale-105" />}>
      <div style={at(20.4, 0.8)}><Phone w={8.2} className="art-slide-2"><Reel photo="drip" line="كل قطرة" scale={0.72} /></Phone></div>
      <div style={at(-20.4, 0.8)}><Phone w={8.2} className="art-slide"><Reel photo="pourC" line="بارد لليوم الطويل" scale={0.72} /></Phone></div>
      <div style={at(10.4, 0.4)}><Phone w={8.8} className="art-slide-2"><Reel photo="beans" line="اسمع الطحن" scale={0.77} /></Phone></div>
      <div style={at(-10.4, 0.4)}><Phone w={8.8} className="art-slide"><Reel photo="pourD" line="وصلت طاولتك" scale={0.77} /></Phone></div>
      <div style={at(0)}><Phone w={10.2} className="art-pop"><Reel photo="pourB" line="لحظة الصبّ" scale={0.88} position="60% 50%" /></Phone></div>
    </Scene>
  );
}

const SHIRTS = [['shirtB', 'كتان أزرق'], ['shirtA', 'ياقة صغيرة'], ['shirtC', 'بلوزة واسعة']] as const;

function Fashion() {
  return (
    <Scene w={W} h={H} back={<span className="absolute inset-0 bg-gradient-to-b from-[#e9e3dd] to-[#d3c8be]" />}>
      <div style={at(1.4, 0)}>
        <Browser url="khayt.example" className="art-slide-2 h-[19.4em] w-[26.4em]">
          <div className="flex h-[2.7em] items-center gap-[1.3em] px-[1.4em] text-[#3d3029]">
            <span className="font-display text-[1.35em] leading-none font-black">خيط</span>
            {['الجديد', 'قمصان', 'كتان'].map((x) => <span key={x} className="text-[0.78em] leading-none">{x}</span>)}
            <span className="mr-auto text-[0.78em] leading-none">السلة (2)</span>
          </div>
          <div className="grid grid-cols-3 gap-[0.7em] px-[1.4em]">
            {SHIRTS.map(([photo, name]) => (
              <div key={photo}>
                <Photo name={photo} sizes="(min-width: 1024px) 230px, 120px" className="h-[10.7em] w-full rounded-[0.45em]" />
                <span className="mt-[0.45em] block"><span className="block font-display text-[0.76em] leading-[1.5] font-bold whitespace-nowrap text-[#3d3029]">{name}</span></span>
                <span className="mt-[0.35em] block rounded-[0.4em] bg-[#3d3029] py-[0.42em] text-center text-white"><span className="block font-display text-[0.68em] leading-none font-bold">اختر المقاس</span></span>
              </div>
            ))}
          </div>
        </Browser>
      </div>
      <div style={at(-11.2, 2.2)}>
        <Phone w={7.8} className="art-slide">
          <Photo name="shirtB" sizes="220px" className="absolute inset-x-0 top-0 h-[10.2em] w-full" />
          <div className="absolute inset-x-0 bottom-0 h-[5.7em] rounded-t-[0.8em] bg-white px-[0.7em] pt-[0.6em] text-[#3d3029]">
            <span className="block font-display text-[0.74em] leading-[1.4] font-bold">كتان أزرق</span>
            <span className="mt-[0.45em] flex gap-[0.3em]">
              {['S', 'M', 'L', 'XL'].map((x) => <span key={x} className={`grid h-[1.35em] flex-1 place-items-center rounded-[0.3em] ${x === 'M' ? 'bg-[#3d3029] text-white' : 'bg-[#f0ebe6]'}`}><span className="num text-[0.6em] leading-none font-bold">{x}</span></span>)}
            </span>
            <span className="mt-[0.45em] block rounded-[0.4em] bg-coral py-[0.45em] text-center text-ink"><span className="block font-display text-[0.7em] leading-none font-bold">أكّد الطلب</span></span>
          </div>
        </Phone>
      </div>
    </Scene>
  );
}

function Gym() {
  return (
    <Scene
      w={W} h={H}
      back={<><Photo name="gymA" sizes={FULL} className="absolute inset-0 size-full" /><span className="absolute inset-0 bg-gradient-to-l from-[#031014]/90 via-[#031014]/45 to-transparent" /></>}
    >
      <div className="text-white" style={at(6.6, 1)}>
        <div className="w-[15.4em]">
          <span className="block font-display text-[1.15em] leading-none font-bold text-[#8fe3ea]">نادي نَفَس</span>
          <span className="mt-[0.28em] block font-display text-[3.5em] leading-[1.22] font-black">الحصة الأولى علينا</span>
          <span className="mt-[1.1em] inline-block rounded-[0.6em] bg-[#8fe3ea] px-[1.2em] py-[0.75em] text-[#06262b]"><span className="block font-display text-[0.95em] leading-none font-extrabold">احجز حصتك</span></span>
        </div>
      </div>
      <div style={at(-8.6, 0.3)}>
        <AdCard account="نادي نَفَس" letter="ن" color="#0d4a52" photo="gymB" action="احجز" line="قريب من بيتك" w={12.4} className="art-pop" />
      </div>
    </Scene>
  );
}

function Dental() {
  return (
    <Scene w={W} h={H} back={<span className="absolute inset-0 bg-gradient-to-bl from-[#eef7f6] to-[#cfe4e6]" />}>
      <div style={at(0)}>
        <SpanSlides className="art-pop" photo="smile" titles={['هل يؤلم التبييض؟', 'كم جلسة أحتاج؟', 'متى أرى الفرق؟']} w={9.2} h={18.6} text={5} shift={0.183} gap={0.35} />
      </div>
    </Scene>
  );
}

function Food() {
  return (
    <Scene w={W} h={H} back={<span className="absolute inset-0 bg-gradient-to-bl from-[#fff8ee] to-[#f3e2cb]" />}>
      <div className="flex w-[29.6em] items-center gap-[1.6em]">
        <div className="w-[7.6em] flex-none text-ink">
          <Avatar letter="س" color="#a8432a" size={4.4} />
          <span className="mt-[0.45em] block font-display text-[1.5em] leading-[1.35] font-extrabold">سفرة ستّي</span>
          <span className="mt-[0.3em] block text-[0.92em] leading-[1.6] text-ink-2">أطباق اليوم من مطبخ البيت</span>
          <span className="mt-[0.9em] block rounded-[0.5em] bg-[#a8432a] py-[0.65em] text-center text-white"><span className="block font-display text-[0.88em] leading-none font-bold">متابعة</span></span>
        </div>
        <div className="grid flex-1 grid-cols-3 gap-[0.3em]">
          {Array.from({ length: 9 }, (_, i) => {
            const col = 2 - (i % 3);
            const row = Math.floor(i / 3);
            return (
              <span key={i} className="art-tile relative block h-[6.7em] overflow-hidden rounded-[0.35em]" style={{ ['--dx' as string]: `${(col - 1) * 0.3}em`, ['--dy' as string]: `${(row - 1) * 0.3}em` }}>
                <Photo name="table" sizes="(min-width: 1024px) 900px, 480px" className="absolute h-[20.7em] w-[31.05em]" style={{ left: `${-5.4 - col * 6.9}em`, top: `${-row * 7}em` }} />
              </span>
            );
          })}
        </div>
      </div>
    </Scene>
  );
}

function Build() {
  return (
    <Scene
      w={W} h={H}
      back={<><Photo name="siteA" sizes={FULL} className="absolute inset-0 size-full" /><span className="absolute inset-0 bg-[#1b2b3a]/25" /></>}
    >
      <div style={at(1.6, 0)}>
        <Browser url="midmak.example" className="art-slide-2 h-[18.8em] w-[26em]">
          <Photo name="villaA" sizes="(min-width: 1024px) 720px, 420px" className="absolute inset-0 size-full" />
          <span className="absolute inset-0 bg-gradient-to-l from-[#0d1a26]/85 via-[#0d1a26]/35 to-transparent" />
          <div className="relative flex h-[2.9em] items-center gap-[1.3em] px-[1.5em] text-white">
            <span className="font-display text-[1.25em] leading-none font-black">مدماك</span>
            {['المشاريع', 'الخدمات', 'عرض سعر'].map((x) => <span key={x} className="text-[0.78em] leading-none">{x}</span>)}
          </div>
          <div className="relative mt-[1.2em] px-[1.5em] text-white">
            <span className="block max-w-[5.2em] font-display text-[2em] leading-[1.35] font-black">نبني من الحجر الأول</span>
            <span className="mt-[1em] inline-block rounded-[0.5em] bg-white px-[1.1em] py-[0.7em] text-ink"><span className="block font-display text-[0.86em] leading-none font-bold">اطلب عرض سعر</span></span>
          </div>
        </Browser>
      </div>
      <div style={at(-11.2, 2)}>
        <Phone w={7.8} className="art-slide">
          <Photo name="siteC" sizes="220px" className="absolute inset-0 size-full" style={{ objectPosition: '62% 50%' }} />
          <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent" />
          <div className="absolute inset-x-[0.7em] bottom-[1em] text-white">
            <span className="block font-display text-[0.9em] leading-[1.4] font-bold">مراحل المشروع</span>
            <span className="mt-[0.5em] flex gap-[0.25em]">
              {['قبل', 'أثناء', 'بعد'].map((x) => <span key={x} className={`flex-1 rounded-[0.35em] py-[0.42em] text-center ${x === 'أثناء' ? 'bg-white text-ink' : 'bg-white/20'}`}><span className="block font-display text-[0.62em] leading-none font-bold">{x}</span></span>)}
            </span>
          </div>
        </Phone>
      </div>
    </Scene>
  );
}

const ART: Record<ArtKey, () => ReactNode> = { coffee: Coffee, fashion: Fashion, gym: Gym, dental: Dental, food: Food, build: Build };

export const ART_LABEL: Record<ArtKey, string> = { coffee: 'مقهى', fashion: 'متجر ملابس', gym: 'نادٍ رياضي', dental: 'عيادة أسنان', food: 'مطعم', build: 'مقاولات' };

export function ProjectArt({ art }: { art: ArtKey }) {
  const Piece = ART[art] ?? Coffee;
  return <Piece />;
}
