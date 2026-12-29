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

export function glyphSvg(): string {
  const circles = GLYPH_RADII.map((r, k) => {
    const cx = GLYPH_OFFSET + (k % GLYPH_SIZE) * GLYPH_STEP;
    const cy = GLYPH_OFFSET + Math.floor(k / GLYPH_SIZE) * GLYPH_STEP;
    return `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
  }).join('');
  return `<svg viewBox="0 0 ${GLYPH_BOX} ${GLYPH_BOX}" fill="currentColor" aria-hidden="true">${circles}</svg>`;
}

export function bindComposerGlyph(
  input: HTMLTextAreaElement,
  glyph: HTMLElement,
): void {
  const circles = glyph.querySelectorAll('circle');
  const center = (GLYPH_SIZE - 1) / 2;

  circles.forEach((circle, index) => {
    const x = (index % GLYPH_SIZE) - center;
    const y = Math.floor(index / GLYPH_SIZE) - center;
    const diagonal = Math.abs(Math.abs(x) - Math.abs(y));
    const ring = Math.abs(Math.hypot(x, y) - 2.4);

    circle.style.setProperty(
      '--ready',
      diagonal === 0 ? '11px' : diagonal === 1 ? '6px' : '2px',
    );
    circle.style.setProperty('--typing', ring < 0.6 ? '10px' : '3px');
    circle.style.setProperty('--lag', Math.round(Math.hypot(x, y) * 55) + 'ms');
  });

  input.addEventListener('input', () => {
    glyph.classList.toggle('beat');
  });
}
