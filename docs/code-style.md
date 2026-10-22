# Code Style

## Formatting

- Use Prettier with the repository config in `.prettierrc`
- Keep two-space indentation, single quotes, and LF line endings

## React and TypeScript

- Prefer function components; an error boundary is the one class component
- Use kebab-case file names and named exports
- Keep props explicit with small type aliases or inline object types
- Keep pure logic (state rules, URL parsing) in plain modules under `src/radio/` so it can be unit tested
- Keep side effects that are not React concerns (Web Audio scheduling) out of components

## Styling

- Use CSS Modules next to the component (`name.module.css`) and the tokens in `src/styles/global.css`
- Write styles mobile first; the desktop layout starts at `@media (min-width: 1100px)`
- Use the `desktop-only` / `mobile-only` global helpers only for parts that exist in one layout
- Set `--focus` on a surface instead of overriding outlines one by one: amber on dark surfaces, ink on
  light ones
- Respect `prefers-reduced-motion` for every animation and transition that moves things

## UX Expectations

- Every control is a real button or link with a visible label; toggles use `aria-pressed`
- Tap targets are at least 44 px on mobile
- Avoid hover-only access to information
- Station stepping never scrolls the page; navigation actions (program keys, guide picks, back links)
  may scroll and move focus
- Check 320 px, 390 px, landscape phone, 1100 px and 1440 px when changing layout
- Make loading, success and error states explicit for user-facing async flows

## Documentation Expectations

- Update `README.md` when setup or run commands change
- Update `AGENTS.md` when technical doc files are added, removed or renamed
- Update the relevant file in `docs/` when architecture or conventions change
- Record design decisions in `docs/radio-design-decisions.md` and implementation plans in `docs/plans/`
