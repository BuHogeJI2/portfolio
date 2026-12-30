import { observeCanvas, validDot } from '../canvas';
import type { ScreenDot } from '../field/morph';
import { FIELD_ASPECT, sampleSurface, type Dot } from '../field/surface';
import { figures, GRID, type Figure, type FigureName } from './figures';

const INK = '#1a1b19';
const SIGNAL = '#c7f04b';
const SWEEP = 0.7;
const FRONT = 0.16;
const REACH = 0.16;

type Layer = { figure: Figure; since: number; pixels: Uint8ClampedArray };

export class DotDisplay {
  private readonly lifetime = new AbortController();
  private readonly motion = matchMedia('(prefers-reduced-motion: reduce)');
  private readonly surface: Dot[] = sampleSurface(GRID, GRID);
  private readonly radii = new Float32Array(GRID * GRID);
  private readonly mix = new Float32Array(GRID * GRID);
  private readonly placed = new Float32Array(GRID * GRID * 4);
  private paused = false;
  private size = 0;
  private time = 0;
  private last = 0;
  private frame = 0;
  private visible = false;
  private old?: Layer;
  private now: Layer;
  private name: FigureName;
  private inside = false;
  private strength = 0;
  private point = { x: 0.5, y: 0.5 };
  private target = { x: 0.5, y: 0.5 };
  private shown = { time: 0, x: 0.5, y: 0.5, strength: 0 };

  static create(canvas: HTMLCanvasElement, first: FigureName) {
    const ctx = canvas.getContext('2d');
    const small = document.createElement('canvas');
    small.width = GRID;
    small.height = GRID;
    const raster = small.getContext('2d', { willReadFrequently: true });
    if (ctx && raster) return new DotDisplay(canvas, ctx, raster, first);
  }

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly ctx: CanvasRenderingContext2D,
    private readonly raster: CanvasRenderingContext2D,
    first: FigureName,
  ) {
    this.name = first;
    this.now = this.layer(first);

    const { signal } = this.lifetime;
    observeCanvas(
      canvas,
      signal,
      this.motion,
      () => this.resize(),
      visible => {
        this.visible = visible;
        if (visible) this.resize();
        else this.schedule();
      },
    );
    for (const type of ['pointermove', 'pointerdown'] as const) {
      canvas.addEventListener(
        type,
        event => {
          const box = canvas.getBoundingClientRect();
          if (!box.width || !box.height) return;
          this.target = {
            x: (event.clientX - box.left) / box.width,
            y: (event.clientY - box.top) / box.height,
          };
          if (!this.inside && this.strength < 0.05) this.point = this.target;
          this.inside = true;
        },
        { signal },
      );
    }
    for (const type of ['pointerleave', 'pointercancel'] as const) {
      canvas.addEventListener(type, () => (this.inside = false), { signal });
    }
  }

  dispose() {
    this.lifetime.abort();
    cancelAnimationFrame(this.frame);
  }

  show(name: FigureName, restart = false): void {
    if (name === this.name && !restart) return;
    this.name = name;
    this.old = this.now;
    this.now = this.layer(name);
    this.resize();
  }

  refresh(): void {
    this.resize();
  }

  hold(): void {
    this.paused = true;
    this.resize();
    this.old = undefined;
    this.strength = 0;
    this.now.since = this.time;
    this.shown = { time: this.time, x: 0.5, y: 0.5, strength: 0 };
    this.draw(10);
  }

  release(): void {
    this.paused = false;
    this.resize();
  }

  screenDots(): ScreenDot[] {
    const box = this.canvas.getBoundingClientRect();
    if (!box.width || !box.height) return [];
    return Array.from({ length: GRID * GRID }, (_, k) => {
      const [x, y, r, lime] = this.placed.subarray(k * 4, k * 4 + 4);
      return {
        u: ((k % GRID) + 0.5) / GRID,
        v: (Math.floor(k / GRID) + 0.5) / GRID,
        x: box.left + x,
        y: box.top + y,
        r,
        lime: lime === 1,
      };
    });
  }

  private layer(name: FigureName): Layer {
    return {
      figure: figures[name],
      since: this.time,
      pixels: new Uint8ClampedArray(GRID * GRID * 4),
    };
  }

  private resize(): void {
    this.size = this.canvas.clientHeight ? this.canvas.clientWidth : 0;
    if (!this.size) {
      this.schedule();
      return;
    }
    const ratio = Math.min(devicePixelRatio, 2);
    const pixels = Math.round(this.size * ratio);
    const resized =
      this.canvas.width !== pixels || this.canvas.height !== pixels;
    if (resized) {
      this.canvas.width = pixels;
      this.canvas.height = pixels;
    }
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (resized && !document.hidden && !this.paused && !this.motion.matches) {
      this.draw(10);
    }
    this.schedule();
  }

  private schedule(): void {
    const still = this.motion.matches || this.paused;
    const hidden =
      this.lifetime.signal.aborted ||
      !this.size ||
      !this.visible ||
      document.hidden;
    if (still || hidden) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      if (!hidden && this.motion.matches) this.drawStill();
      return;
    }
    if (this.frame) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(now => this.tick(now));
  }

  private drawStill(): void {
    this.old = undefined;
    this.strength = 0;
    this.time = this.now.since + this.now.figure.still;
    this.shown = { time: this.time, x: 0.5, y: 0.5, strength: 0 };
    this.draw(10);
  }

  private tick(now: number): void {
    const step = Math.min(Math.max(now - this.last, 0), 100) / 1000;
    this.last = now;
    this.time += step;
    const follow = 1 - Math.exp(-step * 9);
    this.strength +=
      ((this.inside ? 1 : 0) - this.strength) * (1 - Math.exp(-step * 5));
    this.point = {
      x: this.point.x + (this.target.x - this.point.x) * follow,
      y: this.point.y + (this.target.y - this.point.y) * follow,
    };

    this.shown = { time: this.time, ...this.point, strength: this.strength };
    this.draw(step);
    this.frame = requestAnimationFrame(next => this.tick(next));
  }

  private paint(layer: Layer): void {
    const { raster } = this;
    raster.setTransform(1, 0, 0, 1, 0, 0);
    raster.fillStyle = '#fff';
    raster.fillRect(0, 0, GRID, GRID);
    layer.figure.draw?.(raster, this.time, this.time - layer.since);
    layer.pixels = raster.getImageData(0, 0, GRID, GRID).data;
  }

  private draw(step: number): void {
    const { ctx, size, now, shown } = this;
    if (!size) return;
    const age = this.time - now.since;
    if (this.old && age > SWEEP * 1.5) this.old = undefined;
    if (this.old) this.paint(this.old);
    this.paint(now);

    const cell = size / GRID;
    const react = 1 - Math.exp(-step * 14);
    const settle = 1 - Math.exp(-step * 6);

    for (let k = 0; k < GRID * GRID; k++) {
      const col = k % GRID;
      const row = Math.floor(k / GRID);
      const place = (col + row) / (2 * GRID);
      const front = this.old ? age / SWEEP - place : 1;
      const layer = this.old && front < 0 ? this.old : now;

      const layerAge = this.time - layer.since;
      const wantMix = layer.figure.wave?.(layerAge) ?? 0;
      this.mix[k] += (wantMix - this.mix[k]) * settle;
      const mix = this.mix[k];

      const p = k * 4;
      const dark = 1 - layer.pixels[p + 1] / 255;
      const isLime = layer.pixels[p + 1] - layer.pixels[p + 2] > 60;
      const flat = isLime ? 0.46 : 0.05 + 0.43 * Math.sqrt(dark);
      const dot = this.surface[k];
      const swell = Math.sin(dot.u * 7.5 + dot.v * 4 - shown.time * 0.9);
      const waveR = (dot.r * size * 0.92 * (1 + 0.1 * swell)) / cell;
      const wantR = flat * (1 - mix) + waveR * mix;
      this.radii[k] += (wantR - this.radii[k]) * react;

      let x = (col + 0.5) / GRID;
      let y = (row + 0.5) / GRID;
      const waveY = 0.5 + (dot.y - 0.5) / FIELD_ASPECT + 0.007 * swell;
      x += (dot.x - x) * mix;
      y += (waveY - y) * mix;

      const kick = this.old ? Math.exp(-((front / FRONT) ** 2)) * 0.02 : 0;
      const dx = x - shown.x;
      const dy = y - shown.y;
      const near =
        shown.strength * Math.exp(-(dx * dx + dy * dy) / (REACH * REACH));
      const sx = (x + kick + dx * 0.25 * near) * size;
      const sy = (y - kick + dy * 0.25 * near) * size;
      const sr = this.radii[k] * cell * (1 + 0.2 * near);

      this.placed.set([sx, sy, sr, isLime && mix < 0.5 ? 1 : 0], k * 4);
    }

    ctx.clearRect(0, 0, size, size);
    this.fill(INK, 0);
    this.fill(SIGNAL, 1);
  }

  private fill(color: string, flag: 0 | 1): void {
    const { ctx, placed } = this;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let k = 0; k < placed.length; k += 4) {
      if (placed[k + 3] !== flag) continue;
      if (!validDot(placed[k], placed[k + 1], placed[k + 2])) continue;
      ctx.moveTo(placed[k] + placed[k + 2], placed[k + 1]);
      ctx.arc(placed[k], placed[k + 1], placed[k + 2], 0, Math.PI * 2);
    }
    ctx.fill();
  }
}
