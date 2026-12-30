import { cases } from '@/content/work';
import { Link } from 'react-router-dom';
import { careerLabel, stepNumber } from '@/agent/blocks/prepared';
import { careerAt, lastYear, type Visit } from '@/agent/workspace';
import { suggestions } from '@/content/prepared';

import {
  examples,
  experience,
  projects,
  workflow,
  type ExampleId,
} from '@/content/records';
import { catalog } from '@/content/public';
import { resolveSource, type SourceId } from '@/content/sources';
import type { Submit } from './questions';
import styles from './workspace.module.css';

interface Props {
  visit: Visit;
  update: (changes: Partial<Visit>) => void;
  submit: Submit;
}

function Evidence({ id, label }: { id: SourceId; label?: string }) {
  const source = resolveSource(catalog, id);
  if (!source) return null;
  if (!source.href) return <span>{source.label}</span>;
  return <a href={source.href}>{label ?? source.label}</a>;
}

function Example({
  id,
  visit,
  update,
}: Pick<Props, 'visit' | 'update'> & { id: ExampleId }) {
  const record = examples[id];
  return (
    <details
      open={visit.expanded}
      onToggle={event => {
        if (event.currentTarget.open !== visit.expanded)
          update({ expanded: event.currentTarget.open });
      }}
    >
      <summary>
        {id === 'podcast.retry'
          ? 'How does it handle failures?'
          : 'Review example · Cookie validation'}
      </summary>
      <p>{record.text}</p>
      <div className={styles.links}>
        <Evidence id={record.source} />
        {'links' in record &&
          record.links.map(source => <Evidence key={source} id={source} />)}
      </div>
    </details>
  );
}

function Project({ visit, update, submit }: Props) {
  const selected =
    visit.project === 'config' ? 'config' : suggestions.built.initial;
  const project = projects[selected];
  return (
    <>
      <div className={styles.tabs} role="group" aria-label="Project">
        {suggestions.built.choices.map(id => (
          <button
            type="button"
            key={id}
            aria-pressed={id === selected}
            onClick={() => {
              if (id !== selected) update({ project: id, expanded: false });
            }}
          >
            {projects[id].label}
          </button>
        ))}
      </div>
      <span className="sr-only" role="status">
        {project.title}
      </span>
      <section
        key={selected}
        className={styles.step}
        aria-label={project.label}
      >
        <p className={styles.meta}>
          {project.role} · {project.stack.join(' · ')}
        </p>
        <h2 className={styles.compact}>{project.title}</h2>
        <dl className={styles.facts}>
          <div>
            <dt>Problem</dt>
            <dd>{project.problem}</dd>
          </div>
          <div>
            <dt>Contribution</dt>
            <dd>{project.text}</dd>
          </div>
          <div>
            <dt>Result</dt>
            <dd>{project.result}</dd>
          </div>
        </dl>
        <div className={styles.links}>
          {'links' in project &&
            project.links.map(id => <Evidence key={id} id={id} />)}
          <Evidence id={project.source} label="Source" />
          {selected === 'config' && (
            <button
              type="button"
              onClick={() => submit(suggestions.agents.question)}
            >
              See it at work
            </button>
          )}
        </div>
        {'exampleId' in project && (
          <Example id={project.exampleId} visit={visit} update={update} />
        )}
      </section>
    </>
  );
}

function Workflow({ visit, update }: Props) {
  const step = workflow[visit.step];
  const { choices } = suggestions.agents;
  return (
    <>
      <div className={styles.steps} role="group" aria-label="Workflow step">
        {choices.map((id, index) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === visit.step}
            className={
              index < choices.indexOf(visit.step) ? styles.passed : undefined
            }
            onClick={() => update({ step: id, expanded: false })}
          >
            {workflow[id].label}
          </button>
        ))}
      </div>
      <span className="sr-only" role="status">
        {step.title}
      </span>
      <section key={visit.step} className={styles.step}>
        <p className={styles.meta}>
          {stepNumber(visit.step)} · {step.label}
        </p>
        <h2>{step.title}</h2>
        <p className={styles.text}>{step.text}</p>
        <div className={styles.links}>
          <Evidence id={step.source} />
        </div>
        {'exampleId' in step && (
          <Example id={step.exampleId} visit={visit} update={update} />
        )}
      </section>
    </>
  );
}

function Career({ visit, update }: Props) {
  const { year } = visit;
  const { current, overlapping } = careerAt(year);
  const first = experience.telecom.from;
  const label = year === lastYear ? 'Now' : String(year);
  const job = experience[current];
  return (
    <>
      <div className={styles.years}>
        <output className={styles.year} htmlFor="year">
          {label}
        </output>
        <div className={styles.ruler}>
          <input
            type="range"
            min={first}
            max={lastYear}
            id="year"
            value={year}
            aria-label="Year"
            aria-valuetext={label + ' · ' + job.label}
            onChange={event =>
              update({ year: event.currentTarget.valueAsNumber })
            }
          />
          <div className={styles.marks} aria-hidden="true">
            {[
              first,
              experience.cities.from,
              experience.travel.from,
              lastYear,
            ].map(mark => (
              <span
                key={mark}
                style={{
                  left:
                    mark === lastYear
                      ? undefined
                      : ((mark - first) / (lastYear - first)) * 100 + '%',
                }}
              >
                {mark === lastYear ? 'Now' : mark}
              </span>
            ))}
          </div>
        </div>
      </div>
      <span className="sr-only" role="status">
        {job.title}
      </span>
      <section key={current} className={styles.step}>
        <p className={styles.meta}>{careerLabel(current)}</p>
        <h2>{job.title}</h2>
        <p className={styles.text}>{job.text}</p>
        {overlapping.map(id => (
          <p className="mt-3 text-content-muted" key={id}>
            Also at {careerLabel(id)}
          </p>
        ))}
        <div className={styles.links}>
          <Evidence id={job.source} />
          {current === 'cities' && (
            <button
              type="button"
              onClick={() => update({ city: (visit.city * 73 + 41) % 9973 })}
            >
              Grow another city
            </button>
          )}
        </div>
      </section>
    </>
  );
}

export function PreparedAnswer(props: Props) {
  switch (props.visit.page) {
    case 'built':
      return <Project {...props} />;
    case 'agents':
      return <Workflow {...props} />;
    case 'experience':
      return <Career {...props} />;
    default:
      return (
        <section className={styles.step}>
          {props.visit.project && (
            <p className={styles.meta}>{cases[props.visit.project].name}</p>
          )}
          <h2 className={styles.compact}>
            No prepared answer for this question
          </h2>
          <p className={styles.text}>
            Try a suggested question below or contact Dmitry directly.
          </p>
          <div className={styles.links}>
            <Link to="/work">Work</Link>
            <Link to="/about#contact">Contact Dmitry</Link>
          </div>
        </section>
      );
  }
}
