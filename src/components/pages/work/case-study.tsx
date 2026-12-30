import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { caseQuestion } from '@/agent/workspace';
import type { Availability } from '@/agent/question';
import { remember, useWorkspaceOpener } from '@/components/agent/visits';
import { Contact } from '@/components/base/contact';
import { DotFigure } from '@/components/base/dot-figure';
import { cases, type CaseId } from '@/content/work';
import { examples, projects } from '@/content/records';
import { sourceLabels, sourceUrls } from '@/content/sources';
import { useHydrated } from '@/hooks/use-hydrated';

const link = 'inline-flex min-h-11 items-center underline hover:no-underline';

function Ask({ id }: { id: CaseId }) {
  const interactive = useHydrated();
  const navigate = useNavigate();
  const preview = useOutletContext<Availability | undefined>();
  const saveFocus = useWorkspaceOpener('ask-project');

  function open() {
    saveFocus();
    const search =
      preview && preview !== 'available' ? '?service=' + preview : '';
    void navigate('/ask' + search, {
      state: remember(caseQuestion(id)),
      flushSync: true,
    });
  }

  return (
    interactive && (
      <button
        type="button"
        className="min-h-11 border border-content bg-content px-4 py-2 text-left font-medium text-canvas hover:bg-accent hover:text-content"
        id="ask-project"
        onClick={open}
      >
        Ask about {cases[id].name}
      </button>
    )
  );
}

function ReviewExample() {
  const example = examples['podcast.cookies'];

  return (
    <section className="max-w-prose">
      <h2 className="text-2xl">What the agent review caught</h2>
      <p className="mt-3">{example.text}</p>
      <div className="mt-1 flex flex-wrap gap-x-6">
        {[example.source, ...example.links].map(source => (
          <a key={source} className={link} href={sourceUrls[source]}>
            {sourceLabels[source]}
          </a>
        ))}
      </div>
    </section>
  );
}

export function CaseStudy({ id }: { id: CaseId }) {
  const item = cases[id];
  const project = id === 'travel' ? undefined : projects[id];

  return (
    <article className="space-y-9 md:space-y-12">
      <div className="flex items-center justify-between gap-6">
        <div>
          <Link to="/work" className={link}>
            ← All work
          </Link>
          <p className="mt-3 text-content-muted">
            {item.role}
            {project && ' · ' + project.stack.join(' · ')}
          </p>
          <h1 className="mt-2">{item.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
            {id === 'podcast' && (
              <a className={link} href={sourceUrls['podcast.listen']}>
                Listen
              </a>
            )}
            {project && (
              <a className={link} href={sourceUrls[project.source]}>
                Source
              </a>
            )}
            <Ask id={id} />
          </div>
        </div>
        <DotFigure
          name={id}
          className="hidden w-[clamp(10rem,18vw,16rem)] shrink-0 md:block"
        />
      </div>
      <div className="grid gap-8 md:grid-cols-2 md:gap-x-[7vw]">
        <section className="space-y-4">
          <h2 className="eyebrow">Result</h2>
          <p className="max-w-[32ch] font-display text-[clamp(1.5rem,2.4vw,2.375rem)] font-medium leading-[1.16] tracking-tight">
            {item.outcome}
          </p>
          <p>{item.problem}</p>
          <p>{item.contribution}</p>
        </section>
        <section className="space-y-4">
          <h2 className="eyebrow">Decision</h2>
          <h3 className="text-2xl md:text-3xl">{item.decision}</h3>
          <p>{item.detail}</p>
          <p>{item.constraint}</p>
          <a className={link} href={sourceUrls[item.source]}>
            {sourceLabels[item.source]}
          </a>
        </section>
      </div>
      {id === 'podcast' && <ReviewExample />}
      <Contact />
    </article>
  );
}
