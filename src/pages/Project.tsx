import { ArrowRightIcon, ArrowUpLeftIcon, PlayIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { ActionLink } from '@/components/ActionLink';
import { Impact } from '@/components/Impact';
import { MediaImage, ProjectCover } from '@/components/MediaImage';
import { ProjectCard } from '@/components/ProjectCard';
import { Reveal, Words } from '@/components/Reveal';
import { useSite } from '@/data/SiteProvider';
import { useEntered } from '@/lib/intro';
import { KIND_LABEL } from '@/lib/kinds';
import { usePageMeta } from '@/lib/meta';
import type { Project as ProjectType } from '@/lib/types';
import { safeUrl } from '@/lib/validation';
import { videoSource } from '@/lib/video';
import NotFound from './NotFound';

function ProjectVideo({ project }: { project: ProjectType }) {
  const [playing, setPlaying] = useState(false);
  const source = videoSource(project.videoUrl);
  if (!source) return null;
  if (source.type === 'link') return <a className="btn btn-quiet" href={source.src} target="_blank" rel="noreferrer">شاهد الفيديو <ArrowUpLeftIcon size={18} weight="bold" aria-hidden="true" /></a>;
  return (
    <div className={`group relative mx-auto overflow-hidden rounded-[1.75rem] bg-ink ${source.tall ? 'aspect-[9/16] max-h-[44rem]' : 'aspect-video'}`}>
      {!playing ? (
        <button type="button" onClick={() => setPlaying(true)} className="absolute inset-0 size-full" aria-label={`شغّل فيديو ${project.title}`}>
          <ProjectCover project={project} />
          <span className="absolute inset-0 grid place-items-center bg-ink/25"><span className="grid size-20 place-items-center rounded-full bg-white text-ink transition-transform duration-300 ease-out group-hover:scale-110"><PlayIcon size={32} weight="fill" aria-hidden="true" /></span></span>
        </button>
      ) : source.type === 'file' ? (
        <video className="size-full" src={source.src} controls autoPlay playsInline><track kind="captions" /></video>
      ) : (
        <iframe className="size-full" src={source.src} title={`فيديو ${project.title}`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox" referrerPolicy="strict-origin-when-cross-origin" />
      )}
    </div>
  );
}

export default function Project() {
  const { slug } = useParams();
  const { projects, ready } = useSite();
  const entered = useEntered();
  const project = projects.find((p) => p.slug === slug);
  usePageMeta(project?.title ?? 'أعمالنا', project?.summary);
  if (!project) return ready ? <NotFound /> : <div className="min-h-dvh" />;
  const others = projects.filter((p) => p.id !== project.id);
  const next = others.filter((p) => p.kinds.some((k) => project.kinds.includes(k))).concat(others).filter((p, i, all) => all.indexOf(p) === i).slice(0, 2);
  const live = safeUrl(project.liveUrl);
  const story = [{ title: 'المشكلة', text: project.challenge }, { title: 'ما نفذناه', text: project.solution }].filter((x) => x.text);
  return (
    <article data-kind={project.kinds[0]}>
      <header className="wrap pt-8 pb-10 sm:pt-12">
        <Link to="/work" className="inline-flex min-h-11 items-center gap-2 font-semibold text-ink-2 hover:text-ink"><ArrowRightIcon size={18} weight="bold" aria-hidden="true" /><span className="footer-link">كل الأعمال</span></Link>
        <Words as="h1" text={project.title} play={entered} className="h-display mt-3 !text-[clamp(2.3rem,1.4rem+3.8vw,4.2rem)]" />
        <p className="mt-4 max-w-[58ch] text-lg text-ink-2">{project.summary}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <p className="font-semibold">{project.client}، {project.sector}{project.year && <>، <span className="num">{project.year}</span></>}</p>
          <ul className="flex flex-wrap gap-2">{project.kinds.map((k) => <li key={k} className="tag" data-kind={k}>{KIND_LABEL[k]}</li>)}</ul>
        </div>
      </header>
      <div className="wrap">
        <Reveal variant="wipe"><div className="group aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-mist md:aspect-[2/1]"><ProjectCover project={project} /></div></Reveal>
        {project.sample && <p className="mt-5 rounded-xl bg-[#fff0dc] px-5 py-3 text-ink"><b>عمل نموذجي.</b> أعددناه لنوضح طريقة عملنا. العميل من خيالنا والأرقام توضيحية.</p>}
      </div>

      <section className="section wrap grid gap-x-16 gap-y-12 lg:grid-cols-2">
        <div className="grid content-start gap-10">
          {story.map((x) => <Reveal key={x.title}><h2 className="text-2xl">{x.title}</h2><p className="mt-3 max-w-[58ch] text-lg text-ink-2">{x.text}</p></Reveal>)}
        </div>
        {(project.metrics.length > 0 || project.impact) && (
          <Reveal className="h-fit rounded-[1.75rem] bg-white/80 p-6 ring-1 ring-line sm:p-9">
            <h2 className="text-2xl">ماذا استفاد العميل</h2>
            {project.impact && <p className="mt-3 text-lg text-ink-2">{project.impact}</p>}
            <div className="mt-8 grid gap-9">{project.metrics.map((m) => <Impact key={m.label} metric={m} large />)}</div>
            {project.sample && project.metrics.length > 0 && <p className="mt-6 text-[0.95rem] text-ink-2">أرقام توضيحية لعمل نموذجي.</p>}
          </Reveal>
        )}
      </section>

      {(project.videoUrl || project.gallery.length > 0 || live) && (
        <section className="wrap grid gap-6 pb-[clamp(4.5rem,9vw,8rem)]" aria-label="من المشروع">
          <ProjectVideo project={project} />
          {project.gallery.length > 0 && <ul className="grid gap-6 sm:grid-cols-2">{project.gallery.map((g, i) => <li key={g} className="aspect-[4/3] overflow-hidden rounded-[1.75rem]"><MediaImage src={g} alt={`صورة ${i + 1} من مشروع ${project.title}`} /></li>)}</ul>}
          {live && <div><a className="btn btn-quiet" href={live} target="_blank" rel="noreferrer">افتح العمل المنشور <ArrowUpLeftIcon size={18} weight="bold" aria-hidden="true" /></a></div>}
        </section>
      )}

      {project.quote && (
        <Reveal as="section" className="wrap pb-[clamp(4.5rem,9vw,8rem)]">
          <blockquote className="max-w-[28ch] font-display text-[clamp(1.6rem,1.2rem+1.8vw,2.6rem)] leading-normal font-bold">«{project.quote}»</blockquote>
          {project.quoteBy && <p className="mt-4 text-lg text-ink-2">{project.quoteBy}</p>}
        </Reveal>
      )}

      <section className="wrap pb-[clamp(4.5rem,9vw,8rem)]">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-[1.75rem] bg-(--k-soft) p-7 sm:p-10">
          <h2 className="h-card !text-2xl">تريد نتيجة تشبهها لمشروعك؟</h2>
          <ActionLink to="/order">اطلب خدمتك</ActionLink>
        </div>
        {next.length > 0 && <><h2 className="h-section mt-20">أعمال أخرى</h2><ul className="mt-8 grid gap-x-6 gap-y-12 md:grid-cols-2">{next.map((p, i) => <Reveal as="li" key={p.id} delay={i * 0.08}><ProjectCard project={p} /></Reveal>)}</ul></>}
      </section>
    </article>
  );
}
