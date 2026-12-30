import { afterEach, describe, expect, it, vi } from 'vitest';
import { questionLimit } from '../../agent/question';
import { validDot } from '../canvas';
import { pathsBetween } from './morph';
import { originalMesh, sampleSurface } from './surface';
import { defaultColumns, loadWave, pointAtLength, saveWave } from './wave';

describe('wave coordinates', () => {
  it('reverses on every fiftieth character through the full question', () => {
    let last = pointAtLength(0);
    for (let length = 1; length <= questionLimit; length++) {
      const current = pointAtLength(length);
      const forward = Math.floor((length - 1) / 50) % 2 === 0;
      expect(current - last).toBeCloseTo(((forward ? 1 : -1) * 0.62) / 50);
      last = current;
    }
  });

  it('uses the current length independently of pastes or deletions', () => {
    const positions = [0, 150, 100, 25, 200, 175, 0].map(pointAtLength);
    expect(positions).toEqual(
      [0.2, 0.82, 0.2, 0.51, 0.2, 0.51, 0.2].map(value =>
        expect.closeTo(value),
      ),
    );
  });

  it('bounds automatic density and produces valid radii at both editor limits', () => {
    expect([320, 570, 960].map(defaultColumns)).toEqual([50, 60, 72]);
    for (const cols of [8, 50, 72, 110]) {
      const rows = Math.round(cols * 0.69);
      const dots = sampleSurface(cols, rows);
      expect(dots).toHaveLength(cols * rows);
      expect(dots.every(({ x, y, r }) => validDot(x, y, r))).toBe(true);
    }
  });

  it('skips missing transition geometry and invalid circles', () => {
    expect(pathsBetween([], sampleSurface(8, 6))).toEqual([]);
    for (const radius of [0, -1, NaN, Infinity])
      expect(validDot(0, 0, radius)).toBe(false);
    expect(validDot(NaN, 0, 1)).toBe(false);
  });
});

describe('saved wave', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('round-trips the default and custom densities and clears the saved shape on reset', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: store.get.bind(store),
      setItem: store.set.bind(store),
      removeItem: store.delete.bind(store),
    });
    for (const cols of [0, 8, 110]) {
      const shape = { mesh: originalMesh(), cols };
      saveWave(shape);
      expect(store.has('signal-wave')).toBe(true);
      expect(loadWave()).toEqual(shape);
    }
    saveWave(undefined);
    expect(loadWave()).toBeUndefined();
  });

  it('ignores malformed JSON, invalid density and damaged meshes', () => {
    const mesh = originalMesh();
    const values = [
      '{',
      'null',
      '{}',
      ...[1, 7, 8.5, 111, '50', null].map(cols =>
        JSON.stringify({ mesh, cols }),
      ),
      ...[
        [],
        [1],
        [...mesh.y, 0],
        ...[null, 1e100, '0'].map(n => [n, ...mesh.y.slice(1)]),
      ].map(y => JSON.stringify({ mesh: { x: mesh.x, y }, cols: 0 })),
    ];
    for (const value of values) {
      vi.stubGlobal('localStorage', { getItem: () => value });
      expect(loadWave()).toBeUndefined();
    }
  });

  it('tolerates blocked reads, writes and resets', () => {
    function blocked() {
      throw new Error('Storage disabled');
    }
    vi.stubGlobal('localStorage', {
      getItem: blocked,
      setItem: blocked,
      removeItem: blocked,
    });
    expect(loadWave()).toBeUndefined();
    const shape = { mesh: originalMesh(), cols: 50 };
    saveWave(shape);
    expect(loadWave()).toEqual(shape);
    expect(loadWave()?.mesh).not.toBe(shape.mesh);
    saveWave(undefined);
    expect(loadWave()).toBeUndefined();
  });
});
