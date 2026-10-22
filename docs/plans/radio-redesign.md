# Plan: Retro radio redesign

## Task

The current site (home, about, skills, projects, contact pages in a Tailwind design system) looks dated,
carries too much text, presents six near-identical work projects and omits the owner's own projects.
The owner chose a new concept: the whole site is one interactive retro radio. FM · PERSONAL carries his
own tools; AIR · TRAVEL carries the three travel platforms and prints boarding passes. Desktop follows the
"F4" study, mobile the "M1 pocket radio" study. All decisions are recorded in
`docs/radio-design-decisions.md`; this plan turns them into code.

UX, the retro look, interactions, animation and sound matter most. The current code may be replaced
completely, and libraries that no longer fit should be removed.

## Non-goals

- Pixel-perfect copies of the canvas studies. They are references; details will be tuned in the real
  app, especially on real phones.
- Server code, CMS or analytics. The site stays static.
- Light/dark themes. The radio has one palette.
- Component, visual or browser-automation tests. `docs/testing-and-quality.md` rules them out; only pure
  logic gets unit tests.
- Deployment changes. Deployment is managed outside this repository.

## Decisions & rationale

- **Keep Vite, React 19 and TypeScript.** They fit a small interactive single page and the owner knows
  them. A framework with SSR (Next.js, Astro) was rejected: the site is one interactive object with no
  content pages to pre-render.
- **Drop Tailwind (with PostCSS config, autoprefixer, prettier-plugin-tailwindcss, tailwind-merge, clsx)
  and use CSS Modules plus one global token file.** The radio is a set of bespoke, heavily styled parts
  with many states and keyframes; utility classes would make that harder to read. CSS Modules need no
  extra dependency in Vite. `lightningcss` stays as the CSS minifier.
- **Drop react-router-dom.** There is one screen. The selected station is kept in the URL as
  `?station=<id>` via `history.replaceState`, so a station can be shared without adding history entries
  on every tune. Unknown ids fall back to the default station. Old routes keep their meaning: `/about`
  opens ABOUT, `/contact` opens CONTACT, `/projects` opens GUIDE and `/skills` opens the TV toolbox
  (GUIDE until the TV exists); any other path shows the radio. The path is then normalized to `/` with
  `replaceState`, keeping the query. `?station=` and a legacy path combine: the station is tuned and the
  panel is opened. This relies on the host serving `index.html` for unknown paths, as it did for the SPA
  routes.
- **Drop motion and react-icons.** All animation is CSS keyframes and transitions (flaps, needle, knob,
  paper feed, CRT); the few icons are inline SVG. This keeps the bundle small.
- **Drop the theme context and the light/dark toggle.** One retro palette by design.
- **Fonts: DM Sans (variable) and IBM Plex Mono, self-hosted through `@fontsource`.** Same faces as the
  studies, no request to Google Fonts. Manrope is removed.
- **Keep EmailJS** for the CONTACT "request line" form, so no email address is shown or linked on the
  page. This is not recipient privacy: today `VITE_EMAILJS_TO_EMAIL` is sent from the client and is
  embedded in the bundle like every `VITE_*` value. The `.env` variables stay the same for now; moving the
  recipient into the EmailJS template and dropping that variable is an owner follow-up (open question).
  The form's draft and send state live above the printed output, so tuning or switching panels never
  discards typed text or the result of a send in flight.
- **State as a pure reducer** (`src/radio/radio-state.ts`) with unit tests in Vitest. It holds band,
  per-band selection, open panel and a print counter; all tuning rules (wrap-around, AIR reprint, FM
  no-op, band switch keeps each band's last station) live there. This is the "non-trivial logic" the
  testing doc allows tests for.
- **Audio as a plain class** (`src/audio/radio-audio.ts`) outside React, driven by a small hook. Web
  Audio scheduling and lifecycle (visibility, generation guard, audioSession) do not belong in render
  code.
- **One component tree for mobile and desktop**, rearranged with CSS grid areas at a `min-width: 1100px`
  breakpoint (below about 1100 px the desktop cabinet and the paper column no longer fit side by side).
  Below it the pocket radio layout is used (centred, max width about 440 px). Sizes inside the cabinet are
  fluid (container query units for the flap board). A few elements
  exist only in one layout (desktop presets and large flap board; mobile SOUND rim key) and are hidden
  with `display: none` in the other.
- **Retro TV for the long story: implement it.** A `<dialog>` with a CRT frame, channels and a power
  button. It opens from a quiet "More on TV" link on each printed output and on ABOUT. It shows the longer
  project stories, an interview-style about, a career timeline and the toolbox. Content is new, short and
  specific; it reuses facts from the old about/skills/projects data (stack, start year, domains) but not
  their generic prose, which was part of the original complaint. No invented roles, dates or metrics per
  brand. This keeps the radio light
  while still offering detail to visitors who want it. `<dialog>` gives focus trapping, Escape and an
  inert background without a library.
- **App-level error boundary.** Deleting the router also deletes its error page, so the shell gets a small
  React error boundary with a retro "No signal" screen and a reload button.

## Assumptions

- File naming follows the repository: kebab-case files, named exports, `@/` path alias.
- The CV PDF, profile photo and the three travel screenshots stay in `public/`; images of dropped
  projects and unused icons are deleted (they remain in git history).
- `index.html` keeps the canonical URL `https://buhogeji.me/` and the existing social preview image until
  a new one is made.

## Phases

### Phase 1 — Design record and plan

- **Goal:** record the session's decisions and this plan.
- **Changes:** `docs/radio-design-decisions.md`, `docs/plans/radio-redesign.md`, link both from
  `AGENTS.md`.
- **Verification:** files render as Markdown; links in `AGENTS.md` resolve.
- **Done when:** both documents are in the repo.
- **Commit:** `docs: add radio redesign decisions and plan`

### Phase 2 — Radio data and state model

- **Goal:** station data and a tested, pure state model, not yet used by the UI.
- **Changes:** `src/radio/stations.ts` (bands, stations, program panels, travel and personal project
  data), `src/radio/radio-state.ts` (reducer, initial state from the URL, station query string),
  `src/radio/radio-state.test.ts`; add `vitest` and a `test` script; `docs/testing-and-quality.md`
  mentions the new unit tests.
- **Verification:** `yarn test`, `yarn lint`, `yarn typecheck`, `yarn build`.
- **Done when:** tests cover tune wrap-around, FM no-op, AIR reprint, band switch memory, panel toggle,
  panel close on tune, URL parse/serialize and the unknown-id fallback.
- **Commit:** `feat: add radio station data and state model`

### Phase 3 — Radio interface

- **Goal:** the site becomes the radio on mobile and desktop.
- **Changes:** new `src/styles/global.css` (tokens, reset, fonts), `src/app.tsx` (page shell: header,
  links, radio, paper, footer), components under `src/components/radio/` (cabinet, rim keys, band keys,
  dial glass with FM scale and AIR register, LCD, flap board, presets, tuner, grille, slot),
  `src/components/paper/` (feed wrapper, sleeve with project mock-ups, boarding pass, about, contact with
  the EmailJS form, guide), `src/radio/use-radio.ts` (reducer, URL sync, live announcements, focus and
  scroll jobs, swipe on the FM dial), legacy path mapping in `src/radio/radio-state.ts` with tests, the
  error boundary, contact form state held in the app shell, `src/index.tsx` renders the new app;
  `index.html` gets new description, title, theme colour, drops the theme boot script and `dark` class,
  and gets a `<noscript>` list of links.
- **Verification:** `yarn lint`, `yarn typecheck`, `yarn test`, `yarn build`; manual check in
  `yarn dev` at 320×568, 360×640, 390×844, 390×664 (short, browser bars), 844×390 (landscape),
  1099/1100/1280 wide and 1440×900: tuning by knob, arrows, keys, presets, register rows, swipe; band
  switch; reprint; ABOUT/CONTACT/GUIDE open, scroll and focus; Back returns focus; keyboard tab order on
  both layouts, with no focus landing on controls hidden by the layout; `/about`, `/contact`,
  `/projects`, `/skills` and `?station=` deep links; contact form shows the missing-configuration error
  without credentials and keeps its draft across tuning; reduced motion.
- **Done when:** the radio works on both layouts with keyboard and pointer, and the old pages are no longer
  rendered.
- **Commit:** `feat: replace the portfolio with the retro radio`

### Phase 4 — Remove the old site and unused tooling

- **Goal:** no dead code, dependencies or assets from the old design.
- **Changes:** delete `src/pages/`, `src/components/base/`, `src/components/pages/`, `src/contexts/`,
  `src/hooks/use-outside-click.ts`, `src/lib/`, `src/routes.tsx`, `src/global.ts`,
  `src/styles/tailwind.css`, `tailwind.config.js`, `postcss.config.js`, unused images and icons; remove
  `react-router-dom` from `manualChunks` in `vite.config.ts`; remove the dependencies named in
  Decisions; update `.prettierrc`, `README.md`, `AGENTS.md`, `docs/project-structure.md`,
  `docs/code-style.md`.
- **Verification:** `yarn install`, `yarn lint`, `yarn typecheck`, `yarn test`, `yarn build`;
  `grep -r "tailwind\|react-router\|motion" src` returns nothing.
- **Done when:** the build has only the radio and the docs describe the new structure.
- **Commit:** `refactor: remove the previous site and its tooling`

### Phase 5 — Sound

- **Goal:** the opt-in synthesized sound from the design record.
- **Changes:** `src/audio/radio-audio.ts` (FM and AIR beds, crossfade, station click, selector thud,
  paper feed, AIR chime, effect cancelling, visibility suspend/rebase, generation guard, audioSession,
  running check), `src/audio/use-radio-audio.ts`, SOUND controls (desktop pill, mobile rim key) and the
  help line.
- **Verification:** lint, typecheck, test, build; manual listening in desktop Chrome and Safari: start,
  tune, rapid tuning (no stacked effects), band switch, mute during a pending chime, hide and show the
  tab, mute while a resume is pending, unmount during a pending resume (React StrictMode double mount in
  dev), a failed retry. Real-iPhone listening cannot be done here; it stays an open verification for the
  owner and is reported as not done.
- **Done when:** sound starts only on opt-in, follows tuning, and stops cleanly.
- **Commit:** `feat: add synthesized radio sound`

### Phase 6 — Retro TV

- **Goal:** optional long-form detail in a CRT TV.
- **Changes:** `src/components/tv/` (dialog, CRT frame, channels, power-on animation, static between
  channels), `src/radio/tv-channels.ts` (story content), "More on TV" links on outputs and ABOUT, a soft
  static sound when sound is on.
- **Verification:** lint, typecheck, test, build; manual: open from each output, change channels by
  buttons and arrow keys, Escape and power close, focus returns to the opener, reduced motion skips the
  CRT animation, works at 390 px.
- **Done when:** every project and ABOUT can open its TV channel.
- **Commit:** `feat: add retro TV for longer stories`

## Phase dependencies

| Phase | Depends on | Blocks  | Parallel with | Nature of the dependency                                                                           |
| ----- | ---------- | ------- | ------------- | -------------------------------------------------------------------------------------------------- |
| 1     | —          | —       | 2             | Documentation only                                                                                 |
| 2     | —          | 3       | 1             | Phase 3 renders from the station data and reducer                                                  |
| 3     | 2          | 4, 5, 6 | —             | Phase 4 can only delete the old site once nothing renders it; 5 and 6 attach to the new components |
| 4     | 3          | —       | 5, 6          | Deletes code that phase 3 stopped using                                                            |
| 5     | 3          | —       | 4, 6          | Needs the SOUND controls' place and the tune events from `use-radio`                               |
| 6     | 3          | —       | 4, 5          | Needs the printed outputs to host "More on TV"; its static sound uses phase 5's engine if present  |

## Open questions

| Question                     | What's unclear                                                               | Why it matters                                                | Needed by                                |
| ---------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------- | ---------------------------------------- |
| Audio mix on real phones     | Relative loudness of FM bed, AIR pad, chime and paper feed on phone speakers | The owner asked for calm sound; laptop speakers hide problems | After phase 5, owner listening on iPhone |
| Short Safari viewports       | Whether the first project name stays visible with browser bars shown         | The mobile first screen should show a real output             | After phase 3, owner check on a phone    |
| Host fallback for old routes | Whether the host serves `index.html` for `/about`, `/projects`, …            | Old links should land on the radio, not a host 404            | Owner, at deployment                     |
| EmailJS recipient            | Whether the template can hold the recipient so `VITE_EMAILJS_TO_EMAIL` goes  | The address is in the client bundle today                     | Owner, in the EmailJS dashboard          |
| New social preview image     | The old image shows the previous design                                      | Shared links should show the radio                            | Any time after phase 3                   |
