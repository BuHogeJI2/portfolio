import {
  DOT_WEIGHT,
  MESH_COLS,
  MESH_ROWS,
  SHIFT_X,
  SHIFT_Y,
} from './surface-data';

export const FIELD_ASPECT = 841 / 584;

const REFERENCE_WIDTH = 841;
const REFERENCE_COLS = 64;
const EDGE = 0.015;

/** Control points that bend the surface. Editing them reshapes the wave. */
export type Mesh = { x: number[]; y: number[] };

export function originalMesh(): Mesh {
  return { x: [...SHIFT_X], y: [...SHIFT_Y] };
}

/** Undeformed position of a control point, 0 to 1. */
export function restPosition(index: number): { x: number; y: number } {
  const col = index % MESH_COLS;
  const row = Math.floor(index / MESH_COLS);
  return {
    x: EDGE + ((1 - 2 * EDGE) * (col - 1)) / (MESH_COLS - 3),
    y: EDGE + ((1 - 2 * EDGE) * (row - 1)) / (MESH_ROWS - 3),
  };
}

export type Dot = {
  /** Position in the dot grid, 0 to 1. */
  u: number;
  v: number;
  /** Position on the field, 0 to 1 of its width and height. */
  x: number;
  y: number;
  /** Radius as a share of the field width. */
  r: number;
};

function basis(t: number, size: number): { start: number; w: number[] } {
  const scaled = t * (size - 3);
  const start = Math.min(Math.floor(scaled), size - 4);
  const f = scaled - start;
  return {
    start,
    w: [
      (1 - f) ** 3 / 6,
      (3 * f ** 3 - 6 * f ** 2 + 4) / 6,
      (-3 * f ** 3 + 3 * f ** 2 + 3 * f + 1) / 6,
      f ** 3 / 6,
    ],
  };
}

function edgeFade(u: number, v: number): number {
  const wobble = 0.03 * Math.sin(u * 17 + v * 5) + 0.02 * Math.sin(v * 23);
  const dx = Math.min(u, 1 - u) / 0.14;
  const dy = Math.min(v, 1 - v) / 0.12;
  const d = Math.min(1, Math.max(0, Math.min(dx, dy, (dx + dy) / 2) + wobble));
  return 0.3 + 0.7 * d * d * (3 - 2 * d);
}

/**
 * Samples the Signal Field surface on a regular grid.
 *
 * @param cols Number of dots across. The same shape works at any density.
 * @param rows Number of dots down.
 * @param mesh Control points; the approved shape when omitted.
 * @returns Dots in grid order, row by row.
 */
export function sampleSurface(
  cols: number,
  rows: number,
  mesh: Mesh = { x: SHIFT_X, y: SHIFT_Y },
): Dot[] {
  const across = Array.from({ length: cols }, (_, i) =>
    basis(i / (cols - 1), MESH_COLS),
  );
  const down = Array.from({ length: rows }, (_, j) =>
    basis(j / (rows - 1), MESH_ROWS),
  );
  const radiusScale = REFERENCE_COLS / cols / REFERENCE_WIDTH;
  const dots: Dot[] = [];

  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = across[i];
      const b = down[j];
      let shiftX = 0;
      let shiftY = 0;
      let weight = 0;

      for (let m = 0; m < 4; m++) {
        for (let n = 0; n < 4; n++) {
          const k = (b.start + m) * MESH_COLS + a.start + n;
          const w = b.w[m] * a.w[n];
          shiftX += w * mesh.x[k];
          shiftY += w * mesh.y[k];
          weight += w * DOT_WEIGHT[k];
        }
      }

      const u = i / (cols - 1);
      const v = j / (rows - 1);
      dots.push({
        u,
        v,
        x: EDGE + (1 - 2 * EDGE) * u + shiftX,
        y: EDGE + (1 - 2 * EDGE) * v + shiftY,
        r:
          (Math.log1p(Math.exp(3 * weight)) + 0.35) *
          radiusScale *
          edgeFade(u, v),
      });
    }
  }

  return dots;
}
