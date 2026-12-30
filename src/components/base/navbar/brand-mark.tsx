import type { CSSProperties } from 'react';
import { GLYPH_BOX, glyphDots } from '@/visual-engine/field/glyph';

export function BrandMark({ animated = false }: { animated?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${GLYPH_BOX} ${GLYPH_BOX}`}
      className="size-[1.875rem] shrink-0 fill-current"
    >
      {glyphDots.map(({ cx, cy, radius, ready, typing, lag }, index) => (
        <circle
          key={index}
          cx={cx}
          cy={cy}
          r={radius}
          style={
            animated
              ? ({
                  '--ready': ready + 'px',
                  '--typing': typing + 'px',
                  '--lag': lag + 'ms',
                } as CSSProperties)
              : undefined
          }
        />
      ))}
    </svg>
  );
}
