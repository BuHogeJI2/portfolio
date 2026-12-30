import type { Mesh } from './surface';
import { MESH_COLS, MESH_ROWS } from './surface-data';

export type WaveShape = { mesh: Mesh; cols: number };

export const minColumns = 8;
export const maxColumns = 110;
export const maxShift = 2;
const key = 'signal-wave';
let tabWave: WaveShape | null | undefined;

export function pointAtLength(length: number) {
  const pass = length / 50;
  return 0.2 + 0.62 * (1 - Math.abs((pass % 2) - 1));
}

export function defaultColumns(width: number) {
  return Math.round(Math.min(72, Math.max(50, width / 9.5)));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function validAxis(value: unknown): value is number[] {
  return (
    Array.isArray(value) &&
    value.length === MESH_COLS * MESH_ROWS &&
    value.every(
      shift => typeof shift === 'number' && Math.abs(shift) <= maxShift,
    )
  );
}

export function loadWave(): WaveShape | undefined {
  if (tabWave !== undefined)
    return tabWave ? structuredClone(tabWave) : undefined;
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (!isRecord(saved)) return;
    const { cols, mesh } = saved;
    if (!isRecord(mesh) || !validAxis(mesh.x) || !validAxis(mesh.y)) return;
    if (
      typeof cols !== 'number' ||
      (cols !== 0 &&
        (!Number.isInteger(cols) || cols < minColumns || cols > maxColumns))
    )
      return;
    return { mesh: { x: mesh.x, y: mesh.y }, cols };
  } catch {
    return;
  }
}

export function saveWave(shape: WaveShape | undefined) {
  try {
    if (shape) localStorage.setItem(key, JSON.stringify(shape));
    else localStorage.removeItem(key);
    tabWave = undefined;
  } catch {
    tabWave = shape ? structuredClone(shape) : null;
  }
}
