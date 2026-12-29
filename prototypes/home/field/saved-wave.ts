import type { WaveShape } from './signal-field';
import { MESH_COLS, MESH_ROWS } from './surface-data';

const KEY = 'signal-wave';

function isShifts(value: unknown): value is number[] {
  return (
    Array.isArray(value) &&
    value.length === MESH_COLS * MESH_ROWS &&
    value.every(Number.isFinite)
  );
}

export function loadWave(): WaveShape | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!isShifts(saved?.mesh?.x) || !isShifts(saved.mesh.y)) return undefined;
    const cols = Number.isInteger(saved.cols) ? saved.cols : 0;
    return { mesh: saved.mesh, cols: Math.min(110, Math.max(0, cols)) };
  } catch {
    return undefined;
  }
}

export function saveWave(shape: WaveShape | undefined): void {
  try {
    if (shape) localStorage.setItem(KEY, JSON.stringify(shape));
    else localStorage.removeItem(KEY);
  } catch {
    // Storage can be blocked. The wave then lasts until the page is closed.
  }
}
