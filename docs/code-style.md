# Code Style

## Formatting

- Use Prettier with the repository config in `.prettierrc`
- Keep two-space indentation, single quotes, and LF line endings
- Let `prettier-plugin-tailwindcss` sort Tailwind utility classes

## React and TypeScript

- Prefer function components
- Match the surrounding file style for explicit return types when editing existing code
- Keep props explicit with named interfaces or small inline object types
- Keep route files in `src/pages/` thin and move page sections into `src/components/pages`

## File Organization

- Put reusable primitives in `src/components/base/`
- Put route-specific sections in `src/components/pages/<page>/`
- Keep static content near the component in `*.const.ts` or `*.const.tsx`
- Use nearby `*.styles.ts` files when extracted class groups make the component easier to read

## Styling

- Use the light SIGNAL tokens in `src/styles/tailwind.css` and `tailwind.config.js`. Paper maps to `canvas`, Ink to `content`, Muted to `content-muted` and Signal to `accent`. Reserve lime for fills and feedback with dark text. Use `control` for boundaries and `line` for quiet rules.
- Use Inter Tight for headings, Inter for body and controls, and IBM Plex Mono for technical labels. Let enlarged text wrap.
- Align header, main content and footer with `Container`. Use small radii, thin rules and open space. Keep the footer free of a divider.
- Reuse `PageIntro`, `SectionHeading`, `Surface`, `ActionLink` and `Tag`. Preserve a visible keyboard outline and aim for 44px touch targets.
- Keep content visible in static HTML. Respect reduced motion and reserve space for images before they load.
- Use `clsx` or `cn` when conditional class composition improves clarity

## UX Expectations

- Keep navigation, buttons, and links keyboard reachable
- Avoid hover-only access to important information
- Check mobile and desktop layouts when changing UI structure
- Make loading, success, and error states explicit for user-facing async flows

## Documentation Expectations

- Update `README.md` when setup or run commands change
- Update `AGENTS.md` when technical doc files are added, removed, or renamed
- Update the relevant file in `docs/` when architecture or conventions change
- Keep temporary implementation plans under `.tmp/plans/` and durable technical decisions in `docs/`
