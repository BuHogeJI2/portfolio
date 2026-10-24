# Project Structure

The site is one interactive page: a retro radio. FM carries PET PROJECTS (the owner's own tools), AIR
carries CLIENT WORK (the travel platforms), and the ABOUT panel is open on the first visit. The design decisions behind it are in
`docs/radio-design-decisions.md`.

## App Runtime

`src/index.tsx` loads the fonts and `src/styles/global.css`, then renders `App` inside `ErrorBoundary`
and `StrictMode`.

`src/app.tsx` is the page shell:

- the header (name and tagline) and the links (GitHub, LinkedIn, Upwork, CV);
- `Radio`, the cabinet with all controls;
- `Paper`, the printed output beside (desktop) or below (mobile) the radio;
- a polite live region that announces tuning.

`App` owns three hooks: `useRadio` (radio state and behavior), `useRadioAudio` (opt-in sound) and
`useContactForm` (the contact draft and send state, kept here so tuning never discards them).

## Routing and URLs

There is no router. The tuned station lives in `?station=<id>` (written with `history.replaceState`
after the first tune). Paths of the previous site open the matching panel and are then normalized to `/`:
`/about` → ABOUT, `/contact` → CONTACT, `/projects` → GUIDE, and `/skills` opens the TV on the toolbox
channel. The host must serve
`index.html` for unknown paths.

## Directory Map

### `src/radio`

State and data, no markup.

- `stations.ts` — bands, stations, program panels, social links, the FM scale. All site content about
  projects lives here.
- `radio-state.ts` — the pure reducer over four modes (nothing on, panel, band, project) with a
  remembered project per band; the initial state from the URL and legacy paths, and the station query.
  Covered by `radio-state.test.ts`.
- `use-radio.ts` — wires the reducer to the page: URL sync, focus and scroll jobs after navigation
  actions, live announcements, reduced motion.
- `use-flap-text.ts` — the split-flap settle animation as cells.

### `src/audio`

- `radio-audio.ts` — `RadioAudio`, a plain class around Web Audio. One lo-fi bed plays on both bands
  and ducks while the TV is open; tuning adds a click and a paper feed (AIR) or a soft tap (FM), a panel
  card a flick, a band key a selector thud, and the TV has its own power and channel sounds. It suspends while the tab is
  hidden, restarts the scheduler from "now" on return, and ignores promises from an older start/stop
  through a generation counter.
- `use-radio-audio.ts` — creates the engine from the SOUND click (browsers need a user gesture), plays
  cues when the radio state changes, and exposes `on`, `issue` and `toggle` (which retries when blocked).

### `src/components/radio`

The cabinet. `radio.tsx` lays out the rim keys, band keys, grille, display zone, presets, tuner and
slot with CSS grid areas; `display.tsx` renders the green LCD or the large flap board; `dial-glass.tsx`
renders the FM scale (with the optional swipe), the AIR register, or the station index while a panel
is open; `flaps.tsx` renders flap cells.

### `src/components/paper`

The printed outputs. `paper.tsx` picks the sheet and remounts it on every print so its animation replays:
a paper feed for AIR passes, a settle for FM sleeves, a card flip for panels, none for the first output. Sheets: `sleeve.tsx` (FM project), `ticket.tsx` (AIR boarding pass), `blank-slip.tsx` (the empty
tray while no project or panel is on), `about-sheet.tsx`,
`contact-sheet.tsx` (EmailJS form and links), `guide-sheet.tsx`. `station-art.tsx` draws the small
project mock-ups; `sheet-parts.tsx` holds shared pieces.

### `src/components/tv` and `src/tv`

The retro TV for visitors who want to read more. `retro-tv.tsx` is a modal `<dialog>` (focus trap,
Escape, focus return) with a CRT screen and a channel panel; Left and Right arrows change channels
(Page Up/Down stay free for reading long stories).
POWER OFF and Escape play a CRT switch-off before the dialog closes.
`src/tv/tv-channels.ts` holds the content: interview, timeline, toolbox and one short story per station,
grouped as ABOUT ME, CLIENT WORK and PET PROJECTS, with a picture block where it helps.
Every printout has a "More on TV" button for its station; ABOUT opens the interview.

### `src/components/page`

`error-boundary.tsx`, the "No signal" screen for render failures, and `sound-pill.tsx`, the desktop
SOUND button. On mobile the SOUND key sits on the radio's rim.

### `src/contact`

`use-contact-form.ts` sends the request line through EmailJS, loaded on first send.

### `src/hooks`, `src/lib`, `src/styles`

`use-reduced-motion.ts`; the `cx` class-name helper; `global.css` with colour and font tokens, the reset,
focus style and the `desktop-only` / `mobile-only` helpers.

### `public`

- `images/projects/` — screenshots of Hotelplan, Migros-Ferien and Travelhouse
- `images/photos/` — the profile photo used in ABOUT
- `images/social/` — the social preview image
- `files/` — the CV PDF
- `favicon.svg`

## Layout

One component tree serves both layouts. Below 1100 px the radio is an upright pocket radio and the paper
feeds out below it; from 1100 px the tabletop cabinet sits beside the paper. A few parts exist in one
layout only and are hidden with `desktop-only` / `mobile-only` (the FM presets and the large flap board on
desktop, "Back to the dial" on mobile).

## Runtime Notes

- Dev server port is fixed to `5173` in `vite.config.ts`; `vite-plugin-mkcert` provides local HTTPS
- DM Sans and IBM Plex Mono are bundled through `@fontsource`
- The contact form uses the EmailJS values from `.env`; `VITE_EMAILJS_TO_EMAIL` ends up in the client
  bundle like every `VITE_*` value
- `index.html` owns the title, description, canonical URL, social metadata, theme colour and a
  `<noscript>` fallback with the main links
- The canonical public URL is `https://buhogeji.me`; deployment is managed outside this repository
