import { Link } from 'react-router';
import { KIND_LABEL } from '@/lib/kinds';
import type { Project } from '@/lib/types';
import { changeText } from './Impact';
import { ProjectCover } from './MediaImage';

export function SampleTag() {
  return <span className="tag bg-white text-ink ring-1 ring-line">عمل نموذجي</span>;
}

export function ProjectCard({ project, ratio = 'aspect-[4/3]', headline = 'h-card' }: { project: Project; ratio?: string; headline?: string }) {
  const metric = project.metrics[0];
  return (
    <Link to={`/work/${project.slug}`} className="group flex h-full flex-col rounded-[1.75rem]" data-kind={project.kinds[0]}>
      <div className={`relative overflow-hidden rounded-[1.75rem] bg-mist ${ratio}`}>
        <ProjectCover project={project} />
      </div>
      <div className="flex items-start justify-between gap-5 px-1 pt-5">
        <div>
          <h3 className={headline}><span className="footer-link">{project.title}</span></h3>
          <p className="mt-0.5 text-ink-2">{project.client}، {project.sector}</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {project.sample && <li><SampleTag /></li>}
            {project.kinds.map((k) => <li key={k} className="tag" data-kind={k}>{KIND_LABEL[k]}</li>)}
          </ul>
        </div>
        {metric && (
          <p className="flex-none text-left">
            <span className="num block text-[2rem] leading-tight font-extrabold" dir="ltr">{changeText(metric)}</span>
            <span className="block max-w-[9.5rem] text-[0.9rem] leading-snug text-ink-2">{metric.label}</span>
          </p>
        )}
      </div>
    </Link>
  );
}
