import type { DotDisplay } from './display/dot-display';
import type { SignalField } from './field/signal-field';
import {
  morph,
  pathsBetween,
  pathsToGlyph,
  type ScreenDot,
} from './field/morph';

type Surface = 'home' | 'answer';
type Snapshot = { surface: Surface; dots: ScreenDot[] };
let leaving: Snapshot | undefined;
let opened = false;

// React removes the old canvas before the new route measures its destination.
function capture(surface: Surface, dots: ScreenDot[]) {
  const snapshot = { surface, dots };
  leaving = snapshot;
  queueMicrotask(() => {
    if (leaving === snapshot) leaving = undefined;
  });
}

function transition(
  surface: Surface,
  canvas: HTMLCanvasElement,
  renderer: SignalField | DotDisplay,
  start: (dots: ScreenDot[]) => () => void,
) {
  const previous = leaving;
  leaving = undefined;
  let frame = 0;
  let cleanup: (() => void) | undefined;

  if (
    previous?.dots.length &&
    previous.surface !== surface &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches &&
    !document.hidden
  ) {
    canvas.style.visibility = 'hidden';
    frame = requestAnimationFrame(() => {
      frame = 0;
      cleanup = start(previous.dots);
    });
  }

  return () => {
    cleanup?.();
    if (frame) {
      cancelAnimationFrame(frame);
      // StrictMode can remount the destination before its first frame.
      if (previous) capture(previous.surface, previous.dots);
    } else {
      capture(surface, renderer.screenDots());
    }
  };
}

export function revealHome(canvas: HTMLCanvasElement, field: SignalField) {
  return transition('home', canvas, field, dots => {
    const target = field.screenDots();
    field.sleep(true);
    return morph(pathsBetween(dots, target), { duration: 360 }, () => {
      canvas.style.visibility = '';
      field.sleep(false);
    });
  });
}

export function revealAnswer(
  canvas: HTMLCanvasElement,
  display: DotDisplay,
  glyph: HTMLElement,
) {
  let finish: (() => void) | undefined;
  const leave = transition('answer', canvas, display, dots => {
    const pace = opened ? 0.5 : 1;
    opened = true;
    const box = glyph.getBoundingClientRect();
    glyph.style.visibility = 'hidden';
    display.hold();
    const duration = 720 * pace;
    const showGlyph = () => {
      glyph.style.visibility = '';
    };
    const showFigure = () => {
      canvas.style.visibility = '';
      display.release();
      finish = undefined;
    };
    const collapse = morph(pathsToGlyph(dots, box), { duration }, showGlyph);
    const expand = morph(
      pathsToGlyph(display.screenDots(), box),
      { duration, wait: 520 * pace, reverse: true },
      showFigure,
    );
    finish = () => {
      collapse();
      expand();
      showGlyph();
      showFigure();
    };
    return () => {
      collapse();
      expand();
    };
  });
  return { leave, interrupt: () => finish?.() };
}
