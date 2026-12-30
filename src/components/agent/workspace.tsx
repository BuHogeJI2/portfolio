import { useRef, type ReactNode } from 'react';
import { cases } from '@/content/work';
import { illustration } from '@/agent/blocks/prepared';
import type { Availability } from '@/agent/question';
import { careerAt, type Visit } from '@/agent/workspace';
import { BrandMark } from '@/components/base/navbar/brand-mark';
import { Container } from '@/components/base/container/container';
import { Illustration } from './illustration';
import { PreparedAnswer } from './prepared-answer';
import { QuestionField } from './question-field';
import { Caption, Questions, type Submit } from './questions';
import { useWorkspace } from './use-workspace';
import styles from './workspace.module.css';

interface Props {
  entryKey: string;
  visit: Visit;
  update: (changes: Partial<Visit>) => void;
  submit: Submit;
  close: () => void;
  availability: Availability;
  preview: boolean;
  notice: ReactNode;
}

export function Workspace({
  entryKey,
  visit,
  update,
  submit,
  close,
  availability,
  preview,
  notice,
}: Props) {
  const panel = useRef<HTMLElement>(null);
  const glyph = useRef<HTMLDivElement>(null);
  const composing = visit.page === 'ask' && !visit.wording && visit.project;
  useWorkspace(panel, entryKey, close, Boolean(composing));
  const figure = illustration(visit);
  const topic =
    visit.page === 'ask' || visit.page === 'home' ? undefined : visit.page;
  return (
    <Container className="grid grid-cols-1">
      <section
        ref={panel}
        className={styles.workspace}
        data-compose={Boolean(composing)}
        aria-labelledby="question"
      >
        <div className={styles.bar}>
          <a
            href="/"
            className={styles.back}
            onClick={event => {
              if (
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey
              )
                return;
              event.preventDefault();
              close();
            }}
          >
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M17 10H4M9 5l-5 5 5 5" />
            </svg>
            Portfolio
          </a>
          <p className="text-sm text-content-muted">
            {composing
              ? 'Project question'
              : topic
                ? 'Prepared answer'
                : 'No match'}
          </p>
        </div>
        <div className={styles.answer} data-figure={Boolean(figure)}>
          <div className={styles.copy}>
            <div className={styles.heading}>
              <div ref={glyph} className={styles.glyph}>
                <BrandMark />
              </div>
              <h1 id="question" tabIndex={-1}>
                {composing
                  ? 'Ask about ' + cases[composing].name
                  : visit.wording}
              </h1>
            </div>
            {!composing && (
              <PreparedAnswer visit={visit} update={update} submit={submit} />
            )}
          </div>
          {figure && (
            <Illustration
              glyph={glyph}
              name={figure}
              city={visit.city}
              growth={careerAt(visit.year).growth}
            />
          )}
        </div>
        <div className={styles.others}>
          <QuestionField
            followUp={!composing}
            preview={preview}
            availability={availability}
            text={visit.draft}
            onChange={draft => update({ draft })}
            onSubmit={submit}
            caption={<Caption />}
          />
          {notice}
          <Questions except={topic} onSubmit={submit} />
        </div>
      </section>
    </Container>
  );
}
