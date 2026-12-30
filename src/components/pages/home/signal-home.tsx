import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { QuestionField } from '@/components/agent/question-field';
import { Container } from '@/components/base/container/container';
import { Caption, Questions, type Submit } from '@/components/agent/questions';
import { role } from '@/content/profile';
import type { Availability } from '@/agent/question';
import type { SignalField } from '@/visual-engine/field/signal-field';
import { WaveEditor } from './wave-editor';
import styles from './signal-home.module.css';

interface HomeProps {
  availability: Availability;
  onSubmit: Submit;
  text: string;
  setText: (value: string) => void;
  preview?: boolean;
  notice?: ReactNode;
}

export function SignalHome({
  availability,
  onSubmit,
  preview,
  notice,
  text,
  setText,
}: HomeProps) {
  const field = useRef<SignalField | null>(null);
  const intro = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const start = useRef<HTMLDivElement>(null);
  const [questionsFirst, setQuestionsFirst] = useState(false);

  useLayoutEffect(() => {
    const heading = intro.current!;
    const wave = surface.current!;
    const controls = start.current!;
    function arrange() {
      if (
        wave.dataset.open === 'true' ||
        controls.matches(':focus-within') ||
        controls.querySelector('textarea')?.value
      )
        return;
      const height =
        heading.getBoundingClientRect().bottom +
        window.scrollY +
        wave.offsetHeight +
        controls.offsetHeight +
        parseFloat(getComputedStyle(wave).marginTop) +
        parseFloat(getComputedStyle(controls).marginTop);
      setQuestionsFirst(
        matchMedia('(max-width: 63.99rem)').matches && height > innerHeight,
      );
    }
    const observer = new ResizeObserver(arrange);
    for (const part of [heading, wave, controls]) observer.observe(part);
    window.addEventListener('resize', arrange);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', arrange);
    };
  }, []);

  const editor = <WaveEditor key="wave" fieldRef={field} surface={surface} />;
  const controls = (
    <div
      key="questions"
      ref={start}
      className={styles.start}
      onFocus={() => field.current?.hold(true)}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget))
          field.current?.hold(false);
      }}
    >
      <QuestionField
        text={text}
        availability={availability}
        preview={preview}
        onChange={value => {
          setText(value);
          field.current?.type(value.length);
        }}
        onSubmit={onSubmit}
        caption={<Caption />}
      />
      <Questions
        onSubmit={onSubmit}
        onHover={active =>
          field.current?.hold(
            active || Boolean(start.current?.matches(':focus-within')),
          )
        }
      />
      {notice}
    </div>
  );

  return (
    <Container className="grid grid-cols-1">
      <section className={styles.hero} aria-labelledby="headline">
        <div className={styles.intro} ref={intro}>
          <h1 id="headline">
            <span className="block">Building interfaces.</span>{' '}
            <span className="block">Engineering</span>{' '}
            <span className="block">with agents.</span>
          </h1>
          <p className={styles.lead}>{role}</p>
        </div>
        {questionsFirst ? [controls, editor] : [editor, controls]}
      </section>
    </Container>
  );
}
