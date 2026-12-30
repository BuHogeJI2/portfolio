const GLYPH_SIZE = 7;
const GLYPH_BOX = 180;
const GLYPH_OFFSET = 12;
const GLYPH_STEP = 26;

// prettier-ignore
const GLYPH_RADII = [
  9.4, 7, 3.8, 1.8, 2, 2, 3.4,
  10.8, 10.3, 6, 1.5, 2.1, 3.4, 6.1,
  7.6, 9, 10.8, 3.3, 5.6, 4.7, 1.8,
  3.1, 3.3, 6.5, 10, 3.7, 1.5, 1.5,
  3, 3, 5.5, 6.1, 11, 7.3, 4.8,
  4, 5.7, 2.1, 2.8, 8.5, 11, 9,
  6.4, 2.6, 2.2, 2.1, 5.5, 9.3, 11.8,
];

export function BrandMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${GLYPH_BOX} ${GLYPH_BOX}`}
      className="size-[1.875rem] shrink-0 fill-current"
    >
      {GLYPH_RADII.map((radius, index) => (
        <circle
          key={index}
          cx={GLYPH_OFFSET + (index % GLYPH_SIZE) * GLYPH_STEP}
          cy={GLYPH_OFFSET + Math.floor(index / GLYPH_SIZE) * GLYPH_STEP}
          r={radius}
        />
      ))}
    </svg>
  );
}
