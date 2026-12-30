# Testing And Quality

## Current State

- Available scripts: `yarn dev`, `yarn build`, `yarn preview`, `yarn preview:trial`, `yarn lint`, `yarn typecheck`, `yarn test`
- ESLint provides the repository lint gate
- TypeScript runs in no-emit mode as the typecheck gate
- Vitest runs focused Node unit tests under `src/` with `vitest.config.ts`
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

## Offline answer checks

`yarn test` covers content projection, local question matching, visit restoration, timeline overlaps, wave settings, field activity, allowed blocks and the H1 consumer. `yarn typecheck` also checks required credits. No model or credentials are needed.

For cross-review, compare the three JSON Lines files in `src/agent/__fixtures__/` with the H1 examples in the harness project. The producer must still demonstrate that changing the fixture changes the answer and that cancellation prevents a second model turn. The consumer checks ordering, interruption, Stop, citations and restoration. Verify withdrawal separately from a version change, including records that were consulted but never cited.

## Manual Checks That Matter Here

- route navigation works for Home, prepared topics, Work, cases, About and 404
- the brand returns home, Work lists three cases and About links to the CV and agent workflow
- the light layout loads without a theme flash, including with a previous theme preference in storage
- the skip link, navigation and footer have clear keyboard focus, accessible names and logical order
- the footer has no divider and keeps CV, GitHub, LinkedIn, Upwork and Email in order when wrapping
- the three cases show outcomes, decisions and relevant proof without private screenshots
- opening a case question focuses an empty field and preserves the project context. Close before and after submission and verify the original scroll and focus. Repeat from the workflow link on About.
- check clipboard success and denial on About and a case. The address must remain selectable if copying fails.
- 404 and route-level error states provide working Home and Contact recovery actions
- `/experience` resolves through the 404 route rather than a placeholder page
- check 320 × 568, 390 × 844, 430 × 932, 768 × 1024, 1024 × 768 and 1440 × 900. Check landscape, device insets, reduced motion, 200% zoom and enlarged text for clipped controls or horizontal scrolling

## Static Preview Checks

Run `yarn preview:trial` after changes to shared routes, styles or the shell.

- Open `/`, `/work`, each case, `/about#contact` and all three `/explore` topics directly with JavaScript disabled. Check readable content, working links, a single heading at level one, title, description and canonical URL.
- On `/explore/built`, check the Podcast feed answer, Listen and Source links.
- Enable JavaScript, reload each path and check for hydration warnings. Open a question from a case, then use Back and Forward. Verify the page title follows navigation.
- Check the network response for `/ask` (302 to Home), `/explore/problems` (308 to `/explore/built`), `/work/missing` and `/experience` (404 with recovery links).
- Check HTTP 308 redirects for `/projects`, `/skills` and `/contact`. Confirm that `/contact` reaches the email address at `/about#contact` with JavaScript disabled. Check that the address and CV link are present in the generated HTML.

### SIGNAL Home preview

- Compare `/` with the original Home from `yarn vite prototypes/home --host 127.0.0.1`. On short screens the question field moves above the wave. Check that focus, a draft and the open editor each prevent reordering.
- Focus the empty field and check the pulsing X, lime outline and preview hint. Type through 50, 100, 150 and 200 characters. Check reversal, paste, deletion, clearing, the last 20 characters remaining, four-line scrolling and the on-screen keyboard. Verify Shift+Enter and input method composition.
- Try a suggestion, type `projects` and submit an unmatched question. Check that the trial only shows local results. Repeat with `/?service=unavailable` and `/?service=limited`. The hint should appear before focus and the draft should survive.
- Open the wave, drag a point, change Dots, shuffle and close. With keyboard focus on the mesh, arrows select a point and Shift+arrows move it. Escape closes the editor. Reload, reset and reload again. Repeat with blocked storage and a broken `signal-wave` value.
- Switch tabs and return. Check that motion resumes once. With reduced motion or unavailable Canvas, check readable content, usable input, contact and navigation.

### Prepared workspace

- Open Podcast feed, return via Portfolio and reopen. Switch to ai-config and back. Check the figure moves on each visit, including when switching mid-transition, resizing or returning from a hidden tab.
- Ask “How does it handle failures?” on Podcast feed. Check the expanded example and proof. Go Back, switch to ai-config and ask again. Expect an unmatched question with the correct project. Check that the URL, history state and title contain no private wording.
- Visit all five workflow steps, expand Review and open a different question. Check Back and Forward restore the selection, example, scroll position and draft. On Experience check the overlapping dates in 2017, 2018 and 2021, city growth and a new composition.
- On a phone check the sticky return bar, keyboard clearance, dialog focus, Escape and focus return without reopening the keyboard. Reload each topic to check the default selection. Reload an unmatched question to check the return to Home.
- In the trial, use `/preview/answers` to check Stop, confirmed cancellation, interruption, Retry, missing projects and service limits. Verify text survives an unsupported block. Compare sources and run details. Check that these controls are absent from ordinary answers.

## Testing Scope Decision

The testing boundary is deliberately narrow for this small personal portfolio and should not be reopened as routine follow-up work:

- Do not add component tests (CT), visual or visual-regression tests (VT), Playwright, Cypress, or another browser-automation suite.
- Add small unit tests only when non-trivial pure business logic is introduced, such as a validator, mapper, parser, or state reducer.
- Do not create tests for static content, presentational components, route wiring, or styling solely to increase coverage.
- Continue using lint, typecheck, production build, and focused manual browser checks for UI changes.
- Revisit this decision only if the user explicitly changes direction or the application grows materially beyond a static portfolio.
