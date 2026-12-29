export const GRID = 52;
const SIGNAL = '#c7f04b';
const TAU = Math.PI * 2;

/**
 * A picture for the dot display. `draw` paints a tiny GRID x GRID image:
 * dark pixels become large dots, and pixels in the signal colour become lime.
 */
export type Figure = {
  draw?: (ctx: CanvasRenderingContext2D, time: number, age: number) => void;
  /** Share of the Signal Field shape, 0 (flat grid) to 1 (full wave). */
  wave?: (age: number) => number;
  /** A moment that explains the figure when motion is switched off. */
  still: number;
};

const grey = (dark: number) => {
  const c = Math.round(255 * (1 - dark));
  return `rgb(${c} ${c} ${c})`;
};
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));

function disc(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  fill: string,
): void {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0, r), 0, TAU);
  ctx.fill();
}

const wave: Figure = { wave: () => 1, still: 1 };

const config: Figure = {
  still: 1.5,
  draw(ctx, time) {
    const agents = [
      { x: 41, y: 12 },
      { x: 41, y: 40 },
    ];
    ctx.fillStyle = grey(0.85);
    for (let i = 0; i < 5; i++) ctx.fillRect(3, 16 + i * 4.4, 12, 2.6);

    agents.forEach((agent, k) => {
      const path = (t: number) => {
        const s = t * t * (3 - 2 * t);
        return { x: 16 + (agent.x - 24) * t, y: 26 + (agent.y - 26) * s };
      };
      for (let t = 0; t <= 1; t += 0.06) {
        const p = path(t);
        disc(ctx, p.x, p.y, 0.7, grey(0.45));
      }
      const beat = (time * 0.55 + k * 0.5) % 1;
      const received = Math.exp(-((beat - 0.08) ** 2) / 0.01);
      disc(ctx, agent.x, agent.y, 8.5 + received * 1.6, grey(0.32));
      disc(ctx, agent.x, agent.y, 5.4 + received * 1.6, grey(1));
      const pulse = path(beat);
      disc(ctx, pulse.x, pulse.y, 1.9, SIGNAL);
    });
  },
};

// prettier-ignore
const LETTERS: Record<string, string[]> = {
  '<': ['...#', '..#.', '.#..', '#...', '.#..', '..#.', '...#'],
  '>': ['#...', '.#..', '..#.', '...#', '..#.', '.#..', '#...'],
  '/': ['....#', '....#', '...#.', '..#..', '.#...', '#....', '#....'],
  t: ['.#...', '.#...', '####.', '.#...', '.#...', '.#..#', '..##.'],
  a: ['.....', '.....', '.###.', '....#', '.####', '#...#', '.####'],
  s: ['.....', '.....', '.####', '#....', '.###.', '....#', '####.'],
  g: ['.....', '.....', '.####', '#...#', '.####', '....#', '.###.'],
  o: ['.....', '.....', '.###.', '#...#', '#...#', '#...#', '.###.'],
  '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
  k: ['#....', '#....', '#..#.', '#.#..', '##...', '#.#..', '#..#.'],
};

function write(
  ctx: CanvasRenderingContext2D,
  text: string,
  y: number,
  { x = 4, size = 1, fill = grey(1) } = {},
): number {
  ctx.fillStyle = fill;
  for (const letter of text) {
    const rows = LETTERS[letter];
    rows.forEach((row, j) =>
      [...row].forEach((on, i) => {
        if (on === '#') ctx.fillRect(x + i * size, y + j * size, size, size);
      }),
    );
    x += (rows[0].length + 1) * size;
  }
  return x;
}

const prompt: Figure = {
  still: 4.2,
  draw(ctx, _time, age) {
    const t = Math.max(0, age - 0.5) % 6.5;
    const typed = (text: string, from: number) =>
      text.slice(0, Math.floor(clamp((t - from) / 0.7) * text.length));
    let cursor = { x: write(ctx, typed('<task>', 0), 8), y: 8 };
    [36, 28, 33].forEach((width, i) => {
      const part = clamp((t - 0.9 - i * 0.5) / 0.45);
      if (!part) return;
      ctx.fillStyle = grey(0.42);
      ctx.fillRect(9, 20 + i * 5, Math.round(width * part), 2);
      cursor = { x: 10 + Math.round(width * part), y: 17 + i * 5 };
    });
    const close = typed('</task>', 2.5);
    if (close) cursor = { x: write(ctx, close, 37), y: 37 };
    if (t < 3.4 || t % 0.8 < 0.5) {
      ctx.fillStyle = SIGNAL;
      ctx.fillRect(Math.min(cursor.x, 48), cursor.y, 2, 7);
    }
  },
};

const travel: Figure = {
  still: 1,
  draw(ctx, time) {
    ctx.save();
    ctx.translate(26, 26);
    ctx.rotate(Math.PI / 4 + Math.sin(time * 0.7) * 0.06);
    for (let i = 0; i < 6; i++) {
      const y = 14 + ((i * 7 + time * 11) % 42);
      ctx.fillStyle = SIGNAL;
      ctx.fillRect(-1.1, y, 2.2, 3.4);
    }
    for (const [x, speed, length] of [
      [-19, 16, 7],
      [21, 13, 9],
      [-27, 10, 5],
      [29, 18, 6],
    ]) {
      ctx.fillStyle = grey(0.3);
      ctx.fillRect(x, ((time * speed + x * 3 + 200) % 80) - 40, 1.6, length);
    }
    ctx.fillStyle = grey(1);
    ctx.beginPath();
    ctx.ellipse(0, -2, 2.9, 17, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(19, 5);
    ctx.lineTo(19, 8.5);
    ctx.lineTo(0, 3.5);
    ctx.lineTo(-19, 8.5);
    ctx.lineTo(-19, 5);
    ctx.moveTo(0, 9);
    ctx.lineTo(7.5, 14.5);
    ctx.lineTo(7.5, 17);
    ctx.lineTo(0, 14.5);
    ctx.lineTo(-7.5, 17);
    ctx.lineTo(-7.5, 14.5);
    ctx.fill();
    ctx.restore();
  },
};

let citySeed = 7;
export function growNewCity(): void {
  citySeed = (citySeed * 73 + 41) % 9973;
}

const cityGrowth = { goal: 1, now: 1, time: 0 };
/** Sets how much of the city is built, 0 to 1. */
export function setCityGrowth(share: number, instant: boolean): void {
  cityGrowth.goal = share;
  if (instant) cityGrowth.now = share;
}

function noise(i: number, j: number): number {
  const s = Math.sin(i * 127.1 + j * 311.7 + citySeed * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

const city: Figure = {
  still: 3,
  draw(ctx, time, age) {
    const passed = Math.min(0.1, Math.max(0, time - cityGrowth.time));
    cityGrowth.time = time;
    cityGrowth.now += (cityGrowth.goal - cityGrowth.now) * passed * 5;
    const size = 4;
    const step = 9;
    const half = 3;
    const angle = 0.55 + time * 0.12;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const project = (x: number, y: number, z: number) => ({
      x: 26 + (x * cos - y * sin),
      y: 37 + (x * sin + y * cos) * 0.55 - z,
      depth: x * sin + y * cos,
    });

    const buildings = [];
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        const x = (i - (size - 1) / 2) * step;
        const y = (j - (size - 1) / 2) * step;
        const centre = 1 - Math.hypot(x, y) / 32;
        const grow = smooth((age - 0.25 - noise(j, i) * 0.7) / 0.9);
        const height =
          (4 + noise(i, j) ** 1.8 * 30 * centre) *
          grow *
          smooth(cityGrowth.now * 1.7 - noise(i + 9, j) * 0.7);
        buildings.push({ x, y, height, depth: project(x, y, 0).depth });
      }
    }
    buildings.sort((a, b) => a.depth - b.depth);

    const corners = [
      [-half, -half],
      [half, -half],
      [half, half],
      [-half, half],
    ];
    for (const { x, y, height } of buildings) {
      corners.forEach(([ax, ay], k) => {
        const [bx, by] = corners[(k + 1) % 4];
        const a = project(x + ax, y + ay, 0);
        const b = project(x + bx, y + by, 0);
        if (a.x < b.x) return;
        ctx.fillStyle = grey((a.y - b.y) * 0.5 > 0 ? 1 : 0.28);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineTo(b.x, b.y - height);
        ctx.lineTo(a.x, a.y - height);
        ctx.fill();
      });
      ctx.fillStyle = grey(0.02);
      ctx.beginPath();
      for (const [ax, ay] of corners) {
        const p = project(x + ax, y + ay, height);
        ctx.lineTo(p.x, p.y);
      }
      ctx.fill();
    }
  },
};

const harness: Figure = {
  still: 1.2,
  draw(ctx, time) {
    const radius = 16;
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * TAU;
      disc(
        ctx,
        26 + Math.cos(a) * radius,
        26 + Math.sin(a) * radius,
        0.9,
        grey(0.4),
      );
    }
    const run = time * 1.1;
    for (let k = 0; k < 3; k++) {
      const a = -Math.PI / 2 + (k / 3) * TAU;
      const x = 26 + Math.cos(a) * radius;
      const y = 26 + Math.sin(a) * radius;
      const near = Math.max(0, Math.cos(run - a)) ** 24;
      disc(ctx, x, y, 6.4, grey(0.5));
      disc(ctx, x, y, 4.4, grey(0));
      disc(ctx, x, y, 4 * near, grey(0.9));
    }
    for (let i = 0; i < 7; i++) {
      const a = run - i * 0.075;
      disc(
        ctx,
        26 + Math.cos(a) * radius,
        26 + Math.sin(a) * radius,
        2.1 - i * 0.22,
        SIGNAL,
      );
    }
  },
};

function bubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  dark: number,
  show: number,
): void {
  if (!show) return;
  const height = 13 * show;
  ctx.fillStyle = grey(dark);
  ctx.beginPath();
  ctx.roundRect(x, y + 13 - height, width, height, 3 * show);
  ctx.fill();
  if (show < 1) return;
  ctx.fillStyle = grey(dark > 0.5 ? 0 : 1);
  ctx.fillRect(x + 3, y + 4, width - 6, 1.6);
  ctx.fillRect(x + 3, y + 8, (width - 6) * 0.6, 1.6);
}

const talk: Figure = {
  still: 4,
  draw(ctx, _time, age) {
    const t = age % 6;
    bubble(ctx, 3, 3, 30, 0.95, smooth((t - 0.3) / 0.35));
    bubble(ctx, 19, 19, 30, 0.22, smooth((t - 1.4) / 0.35));
    if (t > 2.8) {
      write(ctx, 'go', 30, { x: 5, size: 3, fill: SIGNAL });
    } else if (t > 2 && t % 0.4 < 0.2) {
      ctx.fillStyle = grey(0.7);
      ctx.fillRect(5, 45, 6, 2);
    }
  },
};

const plan: Figure = {
  still: 2.6,
  draw(ctx, _time, age) {
    const t = age % 6.5;
    for (let i = 0; i < 4; i++) {
      const y = 4 + i * 12;
      const done = clamp((t - 0.4 - i * 1.1) / 1);
      ctx.fillStyle = grey(0.2);
      ctx.fillRect(16, y + 2, 32, 5);
      ctx.fillStyle = grey(1);
      ctx.fillRect(16, y + 2, 32 * done, 5);
      ctx.fillStyle = done > 0 && done < 1 ? SIGNAL : grey(0.9);
      ctx.fillRect(3, y, 9, 9);
      if (done === 0) {
        ctx.fillStyle = grey(0);
        ctx.fillRect(5, y + 2, 5, 5);
      }
    }
  },
};

const review: Figure = {
  still: 2.2,
  draw(ctx, time) {
    const y = 26 - Math.cos(time * 0.9) * 17;
    const x = 26 + Math.sin(time * 1.7) * 9;
    ctx.fillStyle = grey(0.9);
    ctx.fillRect(7, 2, 38, 48);
    ctx.fillStyle = grey(0);
    ctx.fillRect(9, 4, 34, 44);
    [28, 20, 25, 14, 27, 22, 17, 24].forEach((width, i) => {
      const lineY = 7 + i * 5;
      const near = Math.abs(lineY + 1 - y) < 7;
      const found = (i === 2 || i === 5) && near;
      ctx.fillStyle = found ? SIGNAL : grey(near ? 1 : 0.35);
      ctx.fillRect(12, lineY, width, 2);
    });
    ctx.strokeStyle = grey(1);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 7, y + 7);
    ctx.lineTo(x + 14, y + 14);
    ctx.stroke();
  },
};

const antenna: Figure = {
  still: 1.4,
  draw(ctx, time) {
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 4; i++) {
      const wave = (time * 0.45 + i / 4) % 1;
      ctx.strokeStyle = grey(0.75 * (1 - wave) ** 0.7);
      for (const side of [0, Math.PI]) {
        ctx.beginPath();
        ctx.arc(26, 14, 5 + wave * 24, side - 0.75, side + 0.75);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = grey(1);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(26, 14);
    ctx.lineTo(16, 50);
    ctx.moveTo(26, 14);
    ctx.lineTo(36, 50);
    for (const y of [26, 34, 42]) {
      const half = ((y - 14) / 36) * 10;
      ctx.moveTo(26 - half, y);
      ctx.lineTo(26 + half, y);
    }
    ctx.stroke();
    disc(ctx, 26, 14, 3.4, SIGNAL);
  },
};

const podcast: Figure = {
  still: 1.3,
  draw(ctx, time) {
    const head = 26;
    for (let i = 0; i < 13; i++) {
      const x = 2 + i * 4;
      const beat = i - time * 2.4;
      const height =
        8 + 30 * Math.abs(Math.sin(beat * 0.9) * Math.cos(beat * 0.37 + 1));
      ctx.fillStyle = grey(x < head ? 1 : 0.35);
      ctx.beginPath();
      ctx.roundRect(x, 26 - height / 2, 2.6, height, 1.3);
      ctx.fill();
    }
    ctx.fillStyle = SIGNAL;
    ctx.fillRect(head - 1, 2, 2, 48);
    disc(ctx, head, 4, 3, SIGNAL);
  },
};

/** One download fails, an old episode is tried, and the update goes on. */
const probe: Figure = {
  still: 2.6,
  draw(ctx, _time, age) {
    const t = age % 6;
    const at = (k: number) => ({
      x: 3 + (k % 4) * 12.4,
      y: 3 + (k >> 2) * 12.4,
    });
    const known = 5;
    const failed = 14;
    for (let k = 0; k < 16; k++) {
      const { x, y } = at(k);
      ctx.fillStyle = grey(k === 15 ? 0.95 * smooth((t - 4) / 0.4) : 0.95);
      if (k === known && t > 2.2 && t < 5.2) ctx.fillStyle = SIGNAL;
      if (k === failed) ctx.fillStyle = grey(t > 3.6 ? 0.18 : 0.6);
      ctx.fillRect(x, y, 9, 9);
      if (k !== failed || t > 3.6) continue;
      ctx.fillStyle = grey(t % 0.5 < 0.25 ? 0 : 0.45);
      ctx.fillRect(x + 2, y + 2, 5, 5);
    }
    const way = smooth((t - 1.2) / 0.9);
    if (way > 0 && way < 1) {
      const from = at(failed);
      const to = at(known);
      disc(
        ctx,
        from.x + 4.5 + (to.x - from.x) * way,
        from.y + 4.5 + (to.y - from.y) * way,
        2.6,
        SIGNAL,
      );
    }
  },
};

const move: Figure = {
  still: 4.6,
  draw(ctx, _time, age) {
    const count = 8;
    const t = (age * 0.8) % (count + 2.5);
    const at = (k: number, side: number) => ({
      x: side + 2.6 + (k % 2) * 8.4,
      y: 6 + (k >> 1) * 10.6,
    });
    ctx.strokeStyle = grey(0.7);
    ctx.lineWidth = 1.4;
    ctx.strokeRect(1.5, 2.5, 19, 47);
    ctx.strokeRect(31.5, 2.5, 19, 47);
    for (let k = 0; k < count; k++) {
      const way = smooth(t - k);
      const from = at(k, 1.4);
      const to = at(k, 31.4);
      const flying = way > 0 && way < 1;
      ctx.fillStyle = flying ? SIGNAL : grey(way ? 1 : 0.5);
      ctx.fillRect(
        from.x + (to.x - from.x) * way,
        from.y - Math.sin(way * Math.PI) * 4,
        6.6,
        8,
      );
    }
  },
};

const masked: Figure = {
  still: 3,
  draw(ctx, _time, age) {
    const t = age % 6;
    [22, 14, 25, 18, 27].forEach((width, i) => {
      const y = 4 + i * 10;
      const hidden = smooth((t - 0.8 - i * 0.45) / 0.4);
      ctx.fillStyle = grey(0.4);
      ctx.fillRect(3, y, 12, 4);
      ctx.fillStyle = grey(1 - hidden);
      ctx.fillRect(20, y, width, 4);
      const active = hidden > 0 && hidden < 1;
      for (let k = 0; k < 7; k++) {
        const r = 1.5 * clamp(hidden * 7 - k);
        if (r) disc(ctx, 22 + k * 4.2, y + 2, r, active ? SIGNAL : grey(1));
      }
    });
  },
};

const verify: Figure = {
  still: 4,
  draw(ctx, _time, age) {
    const t = age % 6.5;
    const total = 24;
    const passed = Math.floor(clamp((t - 0.3) / 2) * total);
    for (let k = 0; k < total; k++) {
      const x = 5 + (k % 8) * 6;
      const y = 36 + Math.floor(k / 8) * 6;
      disc(ctx, x, y, 2.1, grey(k < passed ? 1 : 0.22));
    }
    const drawn = smooth((t - 2.5) / 0.5);
    if (!drawn) return;
    const first = Math.min(1, drawn * 3);
    const second = clamp((drawn - 1 / 3) * 1.5);
    ctx.strokeStyle = SIGNAL;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(13, 16);
    ctx.lineTo(13 + 9 * first, 16 + 9 * first);
    if (second) ctx.lineTo(22 + 18 * second, 25 - 20 * second);
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'miter';
  },
};

const unknown: Figure = {
  still: 1,
  draw(ctx, time) {
    write(ctx, '?', 5, { x: 11, size: 6 });
    if (time % 1.2 < 0.8) {
      ctx.fillStyle = SIGNAL;
      ctx.fillRect(23, 41, 6, 6);
    }
  },
};

export const figures = {
  talk,
  plan,
  review,
  antenna,
  wave,
  config,
  prompt,
  travel,
  city,
  harness,
  podcast,
  probe,
  move,
  masked,
  verify,
  unknown,
} satisfies Record<string, Figure>;

export type FigureName = keyof typeof figures;
