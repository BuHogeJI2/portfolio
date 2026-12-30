import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useWorkspaceOpener } from '@/components/agent/visits';
import { DotFigure } from '@/components/base/dot-figure';
import {
  caseIds,
  casePath,
  cases,
  supportingWork,
  type CaseId,
} from '@/content/work';
import styles from './work.module.css';

export function WorkList() {
  const saveFocus = useWorkspaceOpener('signal-example');
  const [active, setActive] = useState<CaseId>('podcast');

  return (
    <>
      <div className="flex items-center justify-between">
        <h1>Work</h1>
        <DotFigure name={active} className="hidden w-28 md:block" />
      </div>
      <ol className="mt-6">
        {caseIds.map(id => {
          const item = cases[id];

          return (
            <li key={id}>
              <Link
                to={casePath(id)}
                className={styles.row}
                onFocus={() => setActive(id)}
                onPointerEnter={() => setActive(id)}
              >
                <div>
                  <span className="text-sm text-content-muted">
                    {item.role}
                  </span>
                  <h2>{item.name}</h2>
                </div>
                <p>{item.outcome}</p>
                <span className={styles.arrow} aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      <section className="mt-10 lg:mt-16">
        <h2 className="eyebrow">Other work</h2>
        <ul className="mt-5 grid gap-6 md:grid-cols-3 md:gap-10">
          {supportingWork.map(item => (
            <li key={item.name} className="flex max-w-md flex-col">
              <p className="text-sm text-content-muted">{item.type}</p>
              <h3 className="mt-1 text-2xl">{item.name}</h3>
              <p className="mt-2 grow">{item.text}</p>
              <Link
                className="mt-1 inline-flex min-h-11 items-center self-start underline hover:no-underline"
                to={item.href}
                id={item.href.startsWith('/') ? 'signal-example' : undefined}
                onClick={item.href.startsWith('/') ? saveFocus : undefined}
              >
                {item.action}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
