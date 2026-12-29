import {
  FIELD_ASPECT,
  originalMesh,
  restPosition,
  sampleSurface,
  type Dot,
  type Mesh,
} from './surface';
import type { ScreenDot } from './morph';
import { MESH_COLS, MESH_ROWS } from './surface-data';

export type FieldState = 'idle' | 'input';

/** A wave the visitor made. `cols` is 0 when they kept the default density. */
export type WaveShape = { mesh: Mesh; cols: number };

const INK = '#1a1b19';
const SIGNAL = '#c7f04b';
const MAX_PIXEL_RATIO = 2;
const REACH = 0.17;
const RIPPLE_REACH = 0.3;
const REST_POINT = { x: 0.52, y: 0.55 };
const SWEEP_INTERVAL = 8;
const KEY_RIPPLE_DURATION = 0.9;
const CHARACTERS_PER_PASS = 50;

function pulse(distance: number): number {
  if (Math.abs(distance) >= 1) return 0;
  return (1 - distance * distance) ** 2;
}

export class SignalField {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly motion = matchMedia('(prefers-reduced-motion: reduce)');
  private dots: Dot[] = [];
  private width = 0;
  private height = 0;
  private visible = true;
  private frame = 0;
  private lastDraw = 0;
  private time = 0;
  private strength = 0;
  private gather = 0;
  private keyRipples: { x: number; y: number; start: number }[] = [];
  private energy = 0;
  private point = { ...REST_POINT };
  private target = { ...REST_POINT };
  private current: FieldState = 'idle';
  private pointerInside = false;
  private held = false;
  private mesh = originalMesh();
  private goalMesh = originalMesh();
  private bending = false;
  private opened = 0;
  private isOpen = false;
  private grabbed = -1;
  private customCols = 0;
  private edited = false;
  private asleep = false;

  onChange: () => void = () => {};

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    new ResizeObserver(() => this.resize()).observe(canvas);
    new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.schedule();
    }).observe(canvas);
    document.addEventListener('visibilitychange', () => this.schedule());
    this.motion.addEventListener('change', () => this.schedule());

    canvas.addEventListener('pointermove', event => this.follow(event));
    canvas.addEventListener('pointerdown', event => {
      this.follow(event);
      if (!this.isOpen) return;
      this.grabbed = this.closestPoint();
      canvas.setPointerCapture(event.pointerId);
    });
    for (const type of [
      'pointerleave',
      'pointercancel',
      'pointerup',
    ] as const) {
      canvas.addEventListener(type, event => {
        this.grabbed = -1;
        if (type === 'pointerup' && event.pointerType === 'mouse') return;
        this.pointerInside = false;
        this.update();
      });
    }
    this.resize();
  }

  get state(): FieldState {
    return this.current;
  }

  get dotCount(): number {
    return this.dots.length;
  }

  /** Keeps the field in its input state while a control is hovered or focused. */
  hold(active: boolean): void {
    this.held = active;
    if (active && !this.pointerInside) this.target = { ...REST_POINT };
    this.update();
  }

  type(length: number): void {
    const pass = length / CHARACTERS_PER_PASS;
    const progress = 1 - Math.abs((pass % 2) - 1);
    this.target = { x: 0.2 + 0.62 * progress, y: REST_POINT.y };

    if (!this.motion.matches && !this.isOpen) {
      this.keyRipples.push({ ...this.point, start: this.time });
      if (this.keyRipples.length > 4) this.keyRipples.shift();
    }
    this.schedule();
  }

  get columns(): number {
    return this.customCols || this.defaultColumns();
  }

  /** Shows the control mesh and lets the visitor pull it. */
  open(value: boolean): void {
    this.isOpen = value;
    this.keyRipples.length = 0;
    this.grabbed = -1;
    this.schedule();
  }

  /** The visitor's wave, or undefined while it is still the original one. */
  get shape(): WaveShape | undefined {
    if (!this.edited) return undefined;
    const mesh = this.bending ? this.goalMesh : this.mesh;
    return { mesh, cols: this.customCols };
  }

  restore({ mesh, cols }: WaveShape): void {
    this.mesh = mesh;
    this.customCols = cols;
    this.edited = true;
    this.resample();
    this.schedule();
  }

  /** Stops drawing while something else covers the field. */
  sleep(value: boolean): void {
    this.asleep = value;
    this.schedule();
  }

  setColumns(cols: number): void {
    this.customCols = cols;
    this.edited = true;
    this.resample();
    this.schedule();
  }

  reset(): void {
    this.customCols = 0;
    this.edited = false;
    this.bendTo(originalMesh());
    this.resample();
  }

  shuffle(): void {
    const mesh = originalMesh();
    const [a, b, c] = [0, 1, 2].map(() => Math.random() * Math.PI * 2);
    mesh.x.forEach((_, k) => {
      const { x, y } = restPosition(k);
      const edge = Math.max(0, Math.sin(x * Math.PI) * Math.sin(y * Math.PI));
      mesh.x[k] = 0.11 * edge * Math.sin(y * 7 + a) + mesh.x[k] * 0.3;
      mesh.y[k] =
        0.2 * edge * Math.sin(x * 6 + y * 3 + b) +
        0.07 * edge * Math.sin(x * 13 + c) +
        mesh.y[k] * 0.3;
    });
    this.edited = true;
    this.bendTo(mesh);
  }

  private bendTo(mesh: Mesh): void {
    this.goalMesh = mesh;
    this.bending = true;
    if (this.motion.matches) {
      this.mesh = { x: [...mesh.x], y: [...mesh.y] };
      this.bending = false;
      this.resample();
    }
    this.schedule();
  }

  private defaultColumns(): number {
    return Math.round(Math.min(72, Math.max(50, this.width / 9.5)));
  }

  private resample(): void {
    const cols = this.columns;
    const count = this.dots.length;
    this.dots = sampleSurface(cols, Math.round(cols * 0.69), this.mesh);
    if (this.dots.length !== count) this.onChange();
  }

  private handle(k: number): { x: number; y: number } {
    const rest = restPosition(k);
    return { x: rest.x + this.mesh.x[k], y: rest.y + this.mesh.y[k] };
  }

  private closestPoint(): number {
    let best = -1;
    let bestDistance = Infinity;
    for (let row = 1; row < MESH_ROWS - 1; row++) {
      for (let col = 1; col < MESH_COLS - 1; col++) {
        const k = row * MESH_COLS + col;
        const p = this.handle(k);
        const distance = Math.hypot(
          p.x - this.target.x,
          (p.y - this.target.y) / FIELD_ASPECT,
        );
        if (distance < bestDistance) {
          bestDistance = distance;
          best = k;
        }
      }
    }
    return best;
  }

  private pull(ease: number): void {
    const p = this.handle(this.grabbed);
    const dx = (this.target.x - p.x) * ease;
    const dy = (this.target.y - p.y) * ease;
    const col = this.grabbed % MESH_COLS;
    const row = Math.floor(this.grabbed / MESH_COLS);
    this.mesh.x.forEach((_, k) => {
      const far =
        ((k % MESH_COLS) - col) ** 2 + (Math.floor(k / MESH_COLS) - row) ** 2;
      const share = Math.exp(-far / 5);
      this.mesh.x[k] += dx * share;
      this.mesh.y[k] += dy * share;
    });
    this.bending = false;
    this.edited = true;
    this.resample();
  }

  private relax(ease: number): void {
    let left = 0;
    for (const axis of ['x', 'y'] as const) {
      this.mesh[axis].forEach((value, k) => {
        const change = this.goalMesh[axis][k] - value;
        this.mesh[axis][k] += change * ease;
        left = Math.max(left, Math.abs(change));
      });
    }
    if (left < 0.0004) {
      this.mesh = { x: [...this.goalMesh.x], y: [...this.goalMesh.y] };
      this.bending = false;
    }
    this.resample();
  }

  /** Current dots in viewport pixels, for handing over to a transition. */
  screenDots(): ScreenDot[] {
    this.resize();
    const box = this.canvas.getBoundingClientRect();
    const motion = this.motionScale;
    return this.dots.map(dot => {
      const p = this.place(dot, motion);
      return {
        u: dot.u,
        v: dot.v,
        x: box.left + p.x,
        y: box.top + p.y,
        r: p.r,
      };
    });
  }

  private follow(event: PointerEvent): void {
    const box = this.canvas.getBoundingClientRect();
    this.target = {
      x: (event.clientX - box.left) / box.width,
      y: (event.clientY - box.top) / box.height,
    };
    if (!this.pointerInside && this.strength < 0.05) {
      this.point = { ...this.target };
    }
    this.pointerInside = true;
    this.update();
  }

  private update(): void {
    const next = this.pointerInside || this.held ? 'input' : 'idle';
    if (next !== this.current) {
      this.current = next;
      this.onChange();
    }
    this.schedule();
  }

  private resize(): void {
    const width = this.canvas.clientWidth;
    if (!width) return;
    const ratio = Math.min(devicePixelRatio, MAX_PIXEL_RATIO);
    this.width = width;
    this.height = width / FIELD_ASPECT;
    this.canvas.width = Math.round(this.width * ratio);
    this.canvas.height = Math.round(this.height * ratio);
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    this.resample();
    this.draw();
    this.schedule();
  }

  private schedule(): void {
    const covered = !this.visible || this.asleep || document.hidden;
    if (covered || this.motion.matches) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      if (this.motion.matches) this.drawStill();
      return;
    }
    // Pointer events arrive every frame, so a running loop must not be restarted.
    if (this.frame) return;
    this.lastDraw = performance.now();
    this.frame = requestAnimationFrame(now => this.tick(now));
  }

  private drawStill(): void {
    this.strength = this.current === 'input' && !this.isOpen ? 1 : 0;
    this.gather = 0;
    this.keyRipples.length = 0;
    this.opened = this.isOpen ? 1 : 0;
    this.energy = 0;
    if (this.grabbed >= 0) this.pull(1);
    this.point = { ...this.target };
    this.draw();
  }

  private tick(now: number): void {
    const step = Math.min(Math.max(now - this.lastDraw, 0), 100) / 1000;
    this.lastDraw = now;
    this.time += step;

    const goal = this.current === 'input' && !this.isOpen ? 1 : 0;
    const focused = this.held && !this.isOpen ? 1 : 0;
    this.gather += (focused - this.gather) * (1 - Math.exp(-step * 5));
    while (
      this.keyRipples.length &&
      this.time - this.keyRipples[0].start >= KEY_RIPPLE_DURATION
    ) {
      this.keyRipples.shift();
    }

    this.opened +=
      ((this.isOpen ? 1 : 0) - this.opened) * (1 - Math.exp(-step * 6));
    if (this.grabbed >= 0) this.pull(1 - Math.exp(-step * 18));
    else if (this.bending) this.relax(1 - Math.exp(-step * 5));
    this.strength += (goal - this.strength) * (1 - Math.exp(-step * 5));

    const follow = 1 - Math.exp(-step * 9);
    const dx = (this.target.x - this.point.x) * follow;
    const dy = (this.target.y - this.point.y) * follow;
    this.point.x += dx;
    this.point.y += dy;

    const speed = step ? Math.hypot(dx, dy) / step : 0;
    const push = this.isOpen ? 0 : Math.min(1, speed * 1.4);
    const settle = push > this.energy ? 6 : 1.6;
    this.energy += (push - this.energy) * (1 - Math.exp(-step * settle));

    this.draw();
    this.frame = requestAnimationFrame(next => this.tick(next));
  }

  private typingRipple(x: number, y: number): number {
    if (!this.keyRipples.length) return 0;

    let height = 0;
    for (const key of this.keyRipples) {
      const age = (this.time - key.start) / KEY_RIPPLE_DURATION;
      const dx = x - key.x;
      const dy = (y - key.y) / FIELD_ASPECT;
      const distance = Math.sqrt(dx * dx + dy * dy);
      height += pulse((distance - age * 0.48) / 0.075) * (1 - age);
    }
    return Math.min(height, 1.5);
  }

  private get motionScale(): number {
    return this.motion.matches ? 0 : 1 - this.opened;
  }

  private place(dot: Dot, motion: number): { x: number; y: number; r: number } {
    const u = Math.max(0, Math.min(1, dot.x));
    const v = Math.max(0, Math.min(1, dot.y));
    // Use projected positions so overlapping folds move together without bunching up.
    const envelope = 16 * u * (1 - u) * v * (1 - v);
    const flow = motion * envelope * (1 - 0.55 * this.gather);
    const crest = Math.sin(u * 7 + v * 3 - this.time * 1.45);
    const swell = Math.sin(u * 4 - v * 5 + this.time * 0.93);
    const front = (this.time % SWEEP_INTERVAL) * 0.46 - 0.31;
    const signal =
      pulse((u + 0.13 * (v - 0.5) - front) / 0.1) * (1 - this.strength);

    const x =
      dot.x +
      flow * (0.02 * swell - 0.009 * crest) +
      (REST_POINT.x - dot.x) * this.gather * 0.045;
    const y =
      dot.y +
      flow * (0.048 * crest + 0.021 * swell) +
      (REST_POINT.y - dot.y) * this.gather * 0.085;

    const dx = x - this.point.x;
    const dy = (y - this.point.y) / FIELD_ASPECT;
    const distanceSquared = dx * dx + dy * dy;
    const near =
      this.strength * Math.exp(-distanceSquared / (REACH * REACH * 0.5));
    const hover =
      this.energy *
      Math.sin(Math.sqrt(distanceSquared) * 30 - this.time * 6) *
      Math.exp(-distanceSquared / (RIPPLE_REACH * RIPPLE_REACH));
    const ripple = motion * (hover + 0.75 * this.typingRipple(x, y));
    const depth =
      flow * (0.06 * crest + 0.04 * swell + 0.28 * signal - 0.22 * envelope);

    return {
      x: (x + dx * 0.22 * near) * this.width,
      y: (y + dy * FIELD_ASPECT * 0.22 * near - 0.014 * ripple) * this.height,
      r: dot.r * this.width * (1 + depth + 0.15 * near + 0.14 * ripple),
    };
  }

  private draw(): void {
    const { ctx } = this;
    const motion = this.motionScale;
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.fillStyle = INK;
    ctx.beginPath();
    for (const dot of this.dots) {
      const p = this.place(dot, motion);
      if (p.r < 0.18) continue;
      ctx.moveTo(p.x + p.r, p.y);
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    }
    ctx.fill();

    if (this.opened > 0.02) this.drawMesh();

    if (this.strength > 0.02) {
      ctx.fillStyle = SIGNAL;
      ctx.beginPath();
      ctx.arc(
        this.point.x * this.width,
        this.point.y * this.height,
        this.width * 0.0075 * this.strength,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }

  private drawMesh(): void {
    const { ctx, width, height } = this;
    const at = (k: number) => {
      const p = this.handle(k);
      return { x: p.x * width, y: p.y * height };
    };
    const active =
      this.grabbed >= 0
        ? this.grabbed
        : this.pointerInside
          ? this.closestPoint()
          : -1;

    ctx.save();
    ctx.globalAlpha = this.opened;
    ctx.strokeStyle = 'rgb(242 241 236 / 0.55)';
    ctx.lineWidth = 3;
    this.traceMesh(at);
    ctx.stroke();
    ctx.strokeStyle = '#62665d';
    ctx.lineWidth = 1;
    ctx.stroke();

    for (let row = 1; row < MESH_ROWS - 1; row++) {
      for (let col = 1; col < MESH_COLS - 1; col++) {
        const k = row * MESH_COLS + col;
        const p = at(k);
        ctx.fillStyle = k === active ? SIGNAL : '#f2f1ec';
        ctx.beginPath();
        ctx.arc(p.x, p.y, k === active ? 7 : 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  private traceMesh(at: (k: number) => { x: number; y: number }): void {
    const { ctx } = this;
    ctx.beginPath();
    for (let row = 1; row < MESH_ROWS - 1; row++) {
      for (let col = 1; col < MESH_COLS - 1; col++) {
        const p = at(row * MESH_COLS + col);
        if (col === 1) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
    }
    for (let col = 1; col < MESH_COLS - 1; col++) {
      for (let row = 1; row < MESH_ROWS - 1; row++) {
        const p = at(row * MESH_COLS + col);
        if (row === 1) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
    }
  }
}
