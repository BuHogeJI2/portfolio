import { type MouseEvent } from 'react';
import { suggestions, type Topic } from '@/content/prepared';
import { address, topics } from '@/agent/workspace';
import styles from '@/components/pages/home/signal-home.module.css';

export type Submit = (text: string, opener?: string) => void;

export function Caption() {
  return (
    <div className={styles.caption}>
      <span>Suggested questions</span>
      <span className="text-content-muted">Prepared answers</span>
    </div>
  );
}

export function Questions({
  except,
  onSubmit,
  onHover,
}: {
  except?: Topic;
  onSubmit: Submit;
  onHover?: (active: boolean) => void;
}) {
  function choose(event: MouseEvent<HTMLAnchorElement>, topic: Topic) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    )
      return;
    event.preventDefault();
    onSubmit(suggestions[topic].question, event.currentTarget.id);
  }

  return (
    <ul
      className={styles.questions}
      aria-label="Suggested questions"
      onPointerEnter={() => onHover?.(true)}
      onPointerLeave={() => onHover?.(false)}
    >
      {topics
        .filter(topic => topic !== except)
        .map(topic => (
          <li key={topic}>
            <a
              id={'ask-' + topic}
              href={address(topic)}
              onClick={event => choose(event, topic)}
            >
              <span>{suggestions[topic].question}</span>
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M3 10h13M11 5l5 5-5 5" />
              </svg>
            </a>
          </li>
        ))}
    </ul>
  );
}
