# Testing And Quality

## Current State

- Available scripts: `yarn dev`, `yarn build`, `yarn preview`, `yarn lint`, `yarn typecheck`, `yarn test`
- ESLint provides the repository lint gate
- TypeScript runs in no-emit mode as the typecheck gate
- Vitest runs unit tests for pure logic only; today that is the radio state model in `src/radio/radio-state.test.ts` (tuning rules, band memory, panels, station URL, legacy paths) plus station and TV channel data constraints
- There is no CI pipeline documented in the repository

## Minimum Verification For Changes

Run:

```bash
yarn lint
yarn typecheck
yarn test
yarn build
```

Then check the affected user flows in the browser.

## Manual Checks That Matter Here

- tuning works by knob (click and arrow keys), arrows, FM presets (desktop), AIR register rows and the
  optional swipe on the mobile FM dial
- band switch keeps each band's last station; tapping the active AIR channel reprints the pass
- ABOUT, CONTACT and GUIDE open and close; on mobile they scroll to the printout and focus its heading,
  and "Back to radio" returns focus to the key; station stepping never scrolls
- `?station=<id>` opens that station; `/about`, `/contact`, `/projects` and `/skills` open their panel and
  the address becomes `/`
- the contact form shows the missing-configuration error without credentials and keeps its draft when
  tuning away and back
- keyboard tab order on both layouts never lands on a hidden control
- the TV opens from "More on TV" on each printout and from ABOUT, focuses the channel title, changes
  channels by buttons and arrow keys, closes with Escape or POWER OFF and returns focus to the opener
- reduced motion: no flap spin, needle spring, paper feed, smooth scroll or CRT power-on
- sound: starts only from SOUND; rapid tuning does not stack effects; band switch crossfades; mute
  during the pending AIR chime is silent; hiding the tab suspends audio and showing it resumes without a
  burst of missed bars; muting while a resume is pending leaves nothing scheduled; on a real iPhone,
  check the Silent switch hint and the relative loudness of FM, AIR, chime and paper feed
- layout at 320×568, 360×640, 390×844, 390×664, 844×390 (landscape), 1099 and 1100 wide, 1280 and
  1440×900 has no horizontal scroll

## Testing Scope Decision

The testing boundary is deliberately narrow for this small personal portfolio and should not be reopened as routine follow-up work:

- Do not add component tests (CT), visual or visual-regression tests (VT), Playwright, Cypress, or another browser-automation suite.
- Add small unit tests only when non-trivial pure business logic is introduced, such as a validator, mapper, parser, or state reducer.
- Do not create tests for static content, presentational components, route wiring, or styling solely to increase coverage.
- Continue using lint, typecheck, production build, and focused manual browser checks for UI changes.
- Revisit this decision only if the user explicitly changes direction or the application grows materially beyond a static portfolio.

The EmailJS success path still requires valid test credentials. Without them, verify the missing-configuration error path and the form's pending/error accessibility behavior.

Layout and interaction checks can be scripted ad hoc with a local headless browser outside the
repository; such scripts are not committed.
