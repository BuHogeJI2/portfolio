import { validDot } from '../canvas';
import {
  GLYPH_BOX,
  GLYPH_OFFSET,
  GLYPH_RADII,
  GLYPH_SIZE,
  GLYPH_STEP,
} from './glyph';

const STAGGER = 0.28;
const INK = '#1a1b19';
const SIGNAL = '#c7f04b';

type Point = { x: number; y: number; r: number };
export type ScreenDot = Point & { u: number; v: number; lime?: boolean };

type Path = {
  start: ScreenDot;
  end: Point;
  delay: number;
  fuses: boolean;
};
type Timing = { duration?: number; wait?: number; reverse?: boolean };

function ease(t: number): number {
  return t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
}

function cellOf(dot: ScreenDot, size: number): { col: number; row: number } {
  return {
    col: Math.min(size - 1, Math.floor(dot.u * size)),
    row: Math.min(size - 1, Math.floor(dot.v * size)),
  };
}

const delayOf = (dot: ScreenDot) => STAGGER * ((dot.u + 1 - dot.v) / 2);

export function pathsToGlyph(dots: ScreenDot[], glyph: DOMRect): Path[] {
  if (!glyph.width) return [];
  const scale = glyph.width / GLYPH_BOX;
  return dots.map(start => {
    const { col, row } = cellOf(start, GLYPH_SIZE);
    return {
      start,
      end: {
        x: glyph.left + (GLYPH_OFFSET + col * GLYPH_STEP) * scale,
        y: glyph.top + (GLYPH_OFFSET + row * GLYPH_STEP) * scale,
        r: GLYPH_RADII[row * GLYPH_SIZE + col] * scale,
      },
      delay: delayOf(start),
      fuses: true,
    };
  });
}

export function pathsBetween(square: ScreenDot[], target: ScreenDot[]): Path[] {
  const size = Math.sqrt(square.length);
  if (!size || !Number.isInteger(size)) return [];
  return target.map(end => {
    const { col, row } = cellOf(end, size);
    return {
      start: square[row * size + col],
      end,
      delay: delayOf(end),
      fuses: false,
    };
  });
}

export function morph(
  paths: Path[],
  { duration = 720, wait = 0, reverse = false }: Timing,
  onDone: () => void,
): () => void {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (
    !ctx ||
    !paths.length ||
    motion.matches ||
    document.hidden ||
    duration <= 0
  ) {
    onDone();
    return () => {};
  }

  const lifetime = new AbortController();
  const { signal } = lifetime;
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100vw',
    height: '100vh',
    pointerEvents: 'none',
    zIndex: '6',
  });
  canvas.width = innerWidth * ratio;
  canvas.height = innerHeight * ratio;
  document.body.append(canvas);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const begin = performance.now() + wait;
  let frame = 0;
  const cancel = () => {
    lifetime.abort();
    cancelAnimationFrame(frame);
    canvas.remove();
  };
  const finish = () => {
    if (signal.aborted) return;
    cancel();
    onDone();
  };
  document.addEventListener('visibilitychange', finish, { signal });
  window.addEventListener('resize', finish, { signal });
  motion.addEventListener('change', finish, { signal });

  const drawDots = (progress: number, lime: boolean) => {
    ctx.fillStyle = lime ? SIGNAL : INK;
    ctx.beginPath();
    for (const { start, end, delay, fuses } of paths) {
      const t = ease(
        Math.min(1, Math.max(0, (progress - delay) / (1 - STAGGER))),
      );
      if ((!!start.lime && t < 0.5) !== lime) continue;
      const x = start.x + (end.x - start.x) * t;
      const y = start.y + (end.y - start.y) * t;
      const r = fuses
        ? start.r * (1 - 0.45 * t) * (1 - t ** 6) + end.r * t ** 6
        : start.r + (end.r - start.r) * t;
      if (!validDot(x, y, r)) continue;
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
    ctx.fill();
  };

  const tick = (now: number) => {
    const elapsed = Math.min(1, (now - begin) / duration);
    if (elapsed >= 0) {
      const progress = reverse ? 1 - elapsed : elapsed;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      drawDots(progress, false);
      drawDots(progress, true);
    }
    if (elapsed < 1) frame = requestAnimationFrame(tick);
    else finish();
  };
  frame = requestAnimationFrame(tick);
  return cancel;
}
