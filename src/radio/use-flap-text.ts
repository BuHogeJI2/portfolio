import { useEffect, useState } from 'react';
import { FLAP_LENGTH } from './stations';

export type FlapCell = {
  char: string;
  spinning: boolean;
};

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-';
const FLAP_STEP_MS = 45;
const SETTLED = FLAP_LENGTH + 1;

export function toFlapCells(text: string): FlapCell[] {
  return text
    .padEnd(FLAP_LENGTH)
    .split('')
    .map(char => ({ char, spinning: false }));
}

// Characters settle left to right; unsettled ones show a changing letter. The letter is derived
// from the tick so render stays pure.
function settle(text: string, tick: number): FlapCell[] {
  return text
    .padEnd(FLAP_LENGTH)
    .split('')
    .map((char, i) =>
      tick > i
        ? { char, spinning: false }
        : {
            char: ALPHABET[(i * 7 + tick * 13) % ALPHABET.length],
            spinning: true,
          },
    );
}

/** Returns split-flap cells for `text`; a new `trigger` value replays the settle animation. */
export function useFlapText(
  text: string,
  trigger: number,
  animate: boolean,
): FlapCell[] {
  const key = `${trigger}:${text}`;
  const [flip, setFlip] = useState({ key, tick: animate ? 0 : SETTLED });

  if (flip.key !== key) setFlip({ key, tick: animate ? 0 : SETTLED });

  const tick = animate ? flip.tick : SETTLED;

  useEffect(() => {
    if (tick >= SETTLED) return;
    const timer = window.setTimeout(
      () => setFlip(current => ({ ...current, tick: current.tick + 1 })),
      FLAP_STEP_MS,
    );
    return () => window.clearTimeout(timer);
  }, [tick]);

  return tick >= SETTLED ? toFlapCells(text) : settle(text, tick);
}
