import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { fieldState } from '@/agent/field';
import { questionLimit, type Availability } from '@/agent/question';
import { BrandMark } from '@/components/base/navbar/brand-mark';
import styles from './question-field.module.css';

const hints = {
  live: 'New questions go to the live agent when you send them.',
  unavailable: 'Live answers are unavailable. Try a topic below.',
  limited: 'Live answer limit reached. Try a topic below.',
};

interface QuestionFieldProps {
  text: string;
  availability: Availability;
  onChange: (text: string) => void;
  onSubmit: (text: string) => void;
  followUp?: boolean;
  preview?: boolean;
  caption?: ReactNode;
}

function fitInput(input: HTMLTextAreaElement) {
  if (!CSS.supports('field-sizing', 'content')) {
    input.style.height = 'auto';
    input.style.height = input.scrollHeight + 'px';
  }
  if (!input.matches(':focus') || !input.form) return;

  const viewport = window.visualViewport;
  const top = (viewport?.offsetTop ?? 0) + 8;
  const bottom = top + (viewport?.height ?? innerHeight) - 16;
  const rect = input.form.getBoundingClientRect();
  if (rect.bottom > bottom || rect.top < top) {
    input.form.scrollIntoView({ block: 'center', behavior: 'instant' });
    const overflow = input.form.getBoundingClientRect().bottom - bottom;
    if (overflow > 0) {
      const dialog = input.closest<HTMLElement>('[role="dialog"]');
      (dialog ?? window).scrollBy({ top: overflow, behavior: 'instant' });
    }
  }
}

export function QuestionField({
  text,
  availability,
  onChange,
  onSubmit,
  followUp,
  preview,
  caption,
}: QuestionFieldProps) {
  const generatedId = useId();
  const id = followUp ? generatedId : 'query';
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [focused, setFocused] = useState(false);
  const [beat, setBeat] = useState(false);
  const { glyph, remaining, canSubmit, hint } = fieldState({
    focused,
    text,
    availability,
  });
  const nearLimit = remaining <= 20;

  useLayoutEffect(() => {
    const input = inputRef.current!;
    const compact = matchMedia('(max-width: 47.99rem)');
    const update = () => {
      input.placeholder = followUp
        ? 'Ask a follow-up'
        : compact.matches
          ? 'Ask about his work'
          : 'Explore projects, experience or ideas…';
      fitInput(input);
    };
    update();
    window.addEventListener('resize', update);
    window.visualViewport?.addEventListener('resize', update);
    return () => {
      window.removeEventListener('resize', update);
      window.visualViewport?.removeEventListener('resize', update);
    };
  }, [followUp]);

  useLayoutEffect(() => {
    fitInput(inputRef.current!);
  }, [text, focused]);

  return (
    <>
      <form
        className={styles.ask}
        role="search"
        data-glyph={glyph}
        data-beat={beat}
        onSubmit={event => {
          event.preventDefault();
          if (canSubmit) onSubmit(text);
          else inputRef.current?.focus();
        }}
      >
        <BrandMark animated />
        <div className="flex flex-wrap items-baseline justify-between gap-x-1">
          <label htmlFor={id} className="text-sm font-semibold leading-[1.3]">
            Ask the agent
          </label>
          {preview && hint === 'live' && !nearLimit && (
            <span className="font-mono text-xs text-content-muted">
              Preview
            </span>
          )}
          {nearLimit && (
            <span
              className="font-mono text-xs text-content-muted"
              id={id + '-count'}
            >
              {remaining} left
            </span>
          )}
        </div>
        <textarea
          ref={inputRef}
          id={id}
          value={text}
          placeholder={followUp ? 'Ask a follow-up' : 'Ask about his work'}
          rows={1}
          maxLength={questionLimit}
          autoComplete="off"
          enterKeyHint="send"
          aria-describedby={
            id + '-hint' + (nearLimit ? ' ' + id + '-count' : '')
          }
          onChange={event => {
            setBeat(current => !current);
            onChange(event.currentTarget.value);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={event => {
            if (
              event.key !== 'Enter' ||
              event.shiftKey ||
              event.nativeEvent.isComposing ||
              event.keyCode === 229
            )
              return;
            event.preventDefault();
            if (!event.repeat) event.currentTarget.form?.requestSubmit();
          }}
        />
        <button type="submit" aria-label="Send question">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden="true"
          >
            <path d="M12 21V3M4 11l8-8 8 8" />
          </svg>
        </button>
      </form>
      <div className="grid items-center">
        {caption && (
          <div
            className="col-start-1 row-start-1"
            style={{ visibility: hint === 'live' ? 'hidden' : 'visible' }}
          >
            {caption}
          </div>
        )}
        <p
          id={id + '-hint'}
          aria-live="polite"
          className={styles.hint}
          data-state={hint ?? 'live'}
          style={{ visibility: hint ? 'visible' : 'hidden' }}
        >
          {preview && hint === 'live'
            ? 'Preview only. No questions are sent to a live agent.'
            : hints[hint ?? 'live']}
        </p>
      </div>
    </>
  );
}
