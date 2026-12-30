export const GLYPH_SIZE = 7;
export const GLYPH_BOX = 180;
export const GLYPH_OFFSET = 12;
export const GLYPH_STEP = 26;

// prettier-ignore
export const GLYPH_RADII = [
  9.4, 7, 3.8, 1.8, 2, 2, 3.4,
  10.8, 10.3, 6, 1.5, 2.1, 3.4, 6.1,
  7.6, 9, 10.8, 3.3, 5.6, 4.7, 1.8,
  3.1, 3.3, 6.5, 10, 3.7, 1.5, 1.5,
  3, 3, 5.5, 6.1, 11, 7.3, 4.8,
  4, 5.7, 2.1, 2.8, 8.5, 11, 9,
  6.4, 2.6, 2.2, 2.1, 5.5, 9.3, 11.8,
];

export const glyphDots = GLYPH_RADII.map((radius, index) => {
  const col = index % GLYPH_SIZE;
  const row = Math.floor(index / GLYPH_SIZE);
  const x = col - (GLYPH_SIZE - 1) / 2;
  const y = row - (GLYPH_SIZE - 1) / 2;
  const diagonal = Math.abs(Math.abs(x) - Math.abs(y));
  const distance = Math.hypot(x, y);

  return {
    cx: GLYPH_OFFSET + col * GLYPH_STEP,
    cy: GLYPH_OFFSET + row * GLYPH_STEP,
    radius,
    ready: diagonal === 0 ? 11 : diagonal === 1 ? 6 : 2,
    typing: Math.abs(distance - 2.4) < 0.6 ? 10 : 3,
    lag: Math.round(distance * 55),
  };
});
