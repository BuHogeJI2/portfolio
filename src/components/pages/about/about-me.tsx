import { useWorkspaceOpener } from '@/components/agent/visits';
import { Link } from 'react-router-dom';
import { Contact } from '@/components/base/contact';
import { DotFigure } from '@/components/base/dot-figure';
import { ActionLink } from '@/components/base/action-link/action-link';
import { role } from '@/content/profile';
import { experience } from '@/content/records';
import { sourceUrls } from '@/content/sources';
import { careerLabel } from '@/agent/blocks/prepared';

const tools = [
  ['Web interfaces', 'React, Next.js, TypeScript'],
  ['Data and automation', 'GraphQL, Python, GitHub Actions'],
  ['Coding agents', 'Claude Code, Codex'],
];

export function AboutMe() {
  const saveFocus = useWorkspaceOpener('about-agents');

  return (
    <div className="grid gap-y-10 lg:grid-cols-2 lg:gap-x-[7vw] lg:gap-y-16">
      <div>
        <p className="eyebrow">About</p>
        <h1 className="mt-4 max-w-[10ch]">Dmitry Demidovich</h1>
        <p className="mt-5 max-w-[32ch] font-display text-[clamp(1.375rem,2.15vw,2.25rem)] font-medium leading-tight tracking-tight">
          {role}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-1">
          <ActionLink href={sourceUrls.cv}>CV (PDF)</ActionLink>
          <Link
            id="about-agents"
            onClick={saveFocus}
            to="/explore/agents"
            className="inline-flex min-h-11 items-center underline hover:no-underline"
          >
            How he works with agents
          </Link>
        </div>
        <p className="mt-6 max-w-[42ch]">
          Outside his work at GP Solutions, Dmitry builds tools for himself,
          from a{' '}
          <Link className="underline" to="/work/podcast-feed">
            podcast feed
          </Link>{' '}
          for lectures to{' '}
          <Link className="underline" to="/work/ai-config">
            shared instructions for coding agents
          </Link>
          .
        </p>
      </div>
      <section aria-labelledby="jobs">
        <h2 id="jobs" className="eyebrow">
          Employment
        </h2>
        <ol className="mt-4 space-y-6">
          {(['travel', 'cities', 'telecom'] as const).map(id => (
            <li key={id} className="relative">
              {id === 'travel' && (
                <DotFigure
                  name="travel"
                  className="float-right ml-3 hidden w-[clamp(6rem,9vw,10rem)] sm:block"
                />
              )}
              <h3 className="text-xl md:text-2xl">{careerLabel(id)}</h3>
              <p className="mt-2 max-w-prose">{experience[id].text}</p>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="tools">
        <h2 id="tools" className="eyebrow">
          Technologies
        </h2>
        <dl className="mt-4 space-y-3">
          {tools.map(([use, names]) => (
            <div key={use}>
              <dt className="text-sm text-content-muted">{use}</dt>
              <dd>{names}</dd>
            </div>
          ))}
        </dl>
      </section>
      <Contact />
    </div>
  );
}
