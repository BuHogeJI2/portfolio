import { useLayoutEffect, useRef, type RefObject } from 'react';
import { DotDisplay } from '@/visual-engine/display/dot-display';
import {
  setCityGrowth,
  setCitySeed,
  type FigureName,
} from '@/visual-engine/display/figures';
import { revealAnswer } from '@/visual-engine/transition';
import styles from './workspace.module.css';

interface Props {
  glyph: RefObject<HTMLDivElement | null>;
  name: FigureName;
  growth: number;
  city: number;
}

export function Illustration({ glyph, name, growth, city }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const initial = useRef(name);
  const current = useRef<{
    display: DotDisplay;
    interrupt: () => void;
    name: FigureName;
    city: number;
    growth: number;
  } | null>(null);

  useLayoutEffect(() => {
    const element = host.current!;
    const canvas = document.createElement('canvas');
    const display = DotDisplay.create(canvas, initial.current);
    if (!display) {
      element.hidden = true;
      return;
    }
    element.append(canvas);
    const { leave, interrupt } = revealAnswer(canvas, display, glyph.current!);
    current.current = {
      display,
      interrupt,
      name: initial.current,
      city: -1,
      growth: -1,
    };
    return () => {
      leave();
      current.current = null;
      display.dispose();
      canvas.remove();
    };
  }, [glyph]);

  useLayoutEffect(() => {
    const state = current.current;
    if (!state) return;
    const { display } = state;
    const restart = name === 'city' && city !== state.city;
    if (
      state.city !== -1 &&
      (name !== state.name || restart || growth !== state.growth)
    )
      state.interrupt();
    if (name === 'city') {
      setCitySeed(city);
      setCityGrowth(
        growth,
        restart ||
          state.name !== 'city' ||
          matchMedia('(prefers-reduced-motion: reduce)').matches,
      );
    }
    display.show(name, restart);
    display.refresh();
    Object.assign(state, { name, city, growth });
  }, [name, growth, city]);

  return <div ref={host} className={styles.stage} aria-hidden="true" />;
}
