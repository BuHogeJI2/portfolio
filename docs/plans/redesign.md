# Plan: Complete the Portfolio Redesign

## Task

Finish the redesign started by the new homepage and shared shell, making every active route feel like one coherent, product-focused portfolio. Replace the stale TODO with this implementation plan, establish reusable visual foundations, migrate remaining pages, resolve accessibility defects, and complete manual release verification.

## Non-goals

- Do not introduce shadcn/ui, Aceternity, or a carousel without a demonstrated component need.
- Do not invent project metrics, business outcomes, employment details, or client claims.
- Do not add a backend or change the EmailJS integration contract.
- Do not build an Experience page; remove the unfinished route.
- Do not add component tests, visual or visual-regression tests, Playwright, Cypress, or other browser automation for this personal project.
- Add focused unit tests only if non-trivial pure business logic is introduced; do not manufacture coverage for static or presentational code.
- Do not select or perform a production deployment or add analytics.

## Decisions and rationale

- Use the redesigned homepage as the visual reference: warm canvas, navy dark mode, teal accent, soft surfaces, generous rounded geometry, and product-focused copy.
- Adopt self-hosted Manrope Variable as the single display/body family. It adds identity without the complexity of a serif pairing.
- Build a small repository-native component system instead of adopting a UI library.
- Standardize global CTA priority as Contact first, CV second, Projects third.
- Restrict entrance motion to the hero and featured-project presentation. Other sections remain static apart from lightweight interaction feedback.
- Use Hotelplan as the featured project and present the remaining projects as secondary work.
- Use verified qualitative case-study content; omit unsupported metrics.
- Use `public/images/photos/bold.jpg` as the single intentional About portrait.
- Replace the Skills tooltip wall with static capability cards and visible technology tags.
- Keep automated browser coverage out of scope; lint, typecheck, build, and a detailed manual matrix are the intended verification strategy.

## Interfaces and contracts

- Remove the public `/experience` route. Active routes remain `/`, `/about`, `/skills`, `/projects`, `/contact`, and `*`.
- Keep the EmailJS variables and form submission contract unchanged.
- Replace the card-specific project shape with a page-owned project model containing:
  - `id`, `title`, `summary`, `role`, `challenge`, `contribution`, `value`
  - `image`, `href`, `technologies`, and `featured`
- Replace skill-domain tooltip data with capability groups containing:
  - client-facing title and description;
  - concrete outcomes or strengths;
  - associated technology references.
- Add shared presentation primitives for page introductions, section headings, surfaces, action links, tags, and reduced-motion-aware reveals.

## Phases

### Phase 0 — Preserve the plan and retire the TODO

- **Status:** Completed on 2026-08-07.
- **Goal:** Replace the obsolete backlog with a reliable local handoff.
- **Changes:**
  - Save this plan as `.tmp/plans/redesign.md`.
  - Add `/.tmp/` and `/.DS_Store` to `.gitignore`.
  - Remove the existing `/TODO.md` and `/todo.md` ignore entries.
  - Delete the tracked `todo.md`.
  - Remove TODO references from `AGENTS.md` and repository documentation.
  - Correct `docs/testing-and-quality.md` to acknowledge the existing lint and typecheck scripts.
- **Verification:**
  - `git check-ignore -v .tmp/plans/redesign.md` reports `.gitignore`.
  - `rg -n "TODO\\.md|todo\\.md" AGENTS.md README.md docs` returns no stale references.
- **Done when:** The local plan exists, is ignored, the old TODO is removed, and documentation remains navigable.
- **Commit:** `docs: replace todo with redesign plan`

### Phase 1 — Establish the visual foundation

- **Status:** Completed on 2026-08-07.
- **Goal:** Make the homepage language reusable before migrating more pages.
- **Changes:**
  - Add `@fontsource-variable/manrope` and load it globally.
  - Define semantic light/dark tokens for canvas, elevated/subtle surfaces, primary and muted text, accent, borders, focus rings, radii, and shadows.
  - Map Tailwind theme values to those tokens and eliminate new arbitrary color values.
  - Add reusable `PageIntro`, `SectionHeading`, `Surface`, `ActionLink`, `Tag`, and `Reveal` primitives under `src/components/base/`.
  - Standardize route containers on the existing `max-w-6xl` layout.
  - Define primary, secondary, and text action variants with visible keyboard focus.
  - Limit `Reveal` to hero and featured-content variants; disable transforms under reduced motion.
- **Verification:** `yarn lint`, `yarn typecheck`, and `yarn build`.
- **Done when:** The primitives support both themes, responsive layouts, keyboard focus, and the current homepage's visual vocabulary without page-specific duplication.
- **Commit:** `refactor: establish portfolio design system`

### Phase 2 — Normalize the shared shell and homepage

- **Status:** Completed on 2026-08-07.
- **Goal:** Turn the current homepage prototype into the canonical implementation.
- **Changes:**
  - Migrate the navbar, footer, background, and homepage to shared tokens and primitives.
  - Apply Contact → CV → Projects CTA order in the hero, closing CTA, and footer.
  - Move concise proof closer to the hero so it is visible without traversing the full page.
  - Keep motion on the hero and featured project only; remove repeated section/card reveals.
  - Add mobile-menu `aria-expanded`/`aria-controls`, Escape handling, predictable focus, and outside-click closing.
  - Preserve light/dark behavior and reduced-motion handling.
- **Verification:** Check desktop/mobile navigation, CTA order, theme persistence, keyboard focus, Escape closing, and reduced-motion rendering.
- **Done when:** The homepage and shared shell use one component vocabulary and contain no duplicated button, heading, surface, or reveal definitions.
- **Commit:** `refactor: align home page with design system`

### Phase 3 — Rebuild Projects as the proof layer

- **Status:** Completed on 2026-08-07.
- **Goal:** Replace the generic grid with credible featured and secondary case-study presentations.
- **Changes:**
  - Move project content to the new project model.
  - Feature Hotelplan in a full-width module with role, challenge, contribution, qualitative value, stack, screenshot, and explicit external link.
  - Render the other five projects as secondary cards with lower visual weight.
  - Use only repository-supported claims; do not invent impact metrics.
  - Remove nested anchors, buttons inside linked cards, and hover-only information.
  - Remove `CardsWithHover` and its styles if no remaining consumer exists.
  - Do not add a carousel because each project currently has only one image.
- **Verification:** Test every outbound link, keyboard order, mobile card layout, image fallback, and both themes.
- **Done when:** Projects clearly communicates proof and contribution, all controls are semantically valid, and every important detail works without hover.
- **Commit:** `refactor: redesign projects as case studies`

### Phase 4 — Reframe About

- **Status:** Completed on 2026-08-07.
- **Goal:** Replace generic biography copy with a structured professional story.
- **Changes:**
  - Add a strong page introduction centered on product-facing frontend work.
  - Structure content around background, strengths, working style, travel-domain complexity, and current value to teams.
  - Add an experience-highlights sequence using verified facts: frontend career beginning in 2020, specialization in complex travel/search/booking systems, and present product-focused work.
  - Integrate `bold.jpg` as one editorial portrait with meaningful alt text and responsive cropping.
  - End with Contact as primary, CV as secondary, and Projects as tertiary.
  - Remove unused photo-collage code if no other route consumes it.
- **Verification:** Check reading order, portrait crop, text measure, CTA hierarchy, and mobile stacking.
- **Done when:** About supports the same positioning as Home without becoming a duplicate homepage.
- **Commit:** `refactor: redesign about page narrative`

### Phase 5 — Replace the Skills tooltip wall

- **Status:** Completed on 2026-08-07.
- **Goal:** Explain capabilities in client language before listing tools.
- **Changes:**
  - Replace clickable icon pills and the floating tooltip hook with four capability groups:
    - Product interface engineering
    - Frontend systems and data
    - Quality and delivery
    - AI-assisted workflow
  - Give every group an always-visible description and outcome-oriented strengths.
  - Present relevant technologies as secondary tags with icons where useful.
  - Remove click-only behavior and delete obsolete tooltip state/styles.
  - Keep the AI group visually secondary to core engineering capabilities.
- **Verification:** Confirm all information is available to keyboard, touch, and screen-reader users without interaction.
- **Done when:** The page answers what Dzmitry can help with before presenting the stack.
- **Commit:** `refactor: present skills as capabilities`

### Phase 6 — Complete Contact and route-level states

- **Status:** Completed on 2026-08-07.
- **Goal:** Finish conversion and error flows while removing unfinished navigation surface.
- **Changes:**
  - Rebuild Contact with project-fit guidance, response expectations, email/social alternatives, and the existing form inside a consistent elevated surface.
  - Preserve the email/message payload and EmailJS environment variables.
  - Add accessible pending, success, and error announcements with `aria-live`.
  - Remove the Experience route, page, lazy import, and remaining references.
  - Replace the plain router error element with a designed route-error page.
  - Redesign 404 with clear Home and Contact recovery actions.
- **Verification:** Check missing-config error behavior, disabled submission state, keyboard form flow, 404 routing, route errors, and absence of `/experience`.
- **Done when:** Every remaining route is intentional and all failure states match the design system.
- **Commit:** `refactor: complete contact and route states`

### Phase 7 — Metadata, assets, cleanup, and documentation

- **Status:** Completed on 2026-08-10.
- **Goal:** Remove migration residue and finish presentation outside page content.
- **Changes:**
  - Add a descriptive title, meta description, canonical/social metadata, theme colors, favicon, and a branded 1200×630 social-preview asset.
  - Audit image alt text, aspect ratios, lazy/eager loading, and layout stability.
  - Remove unused legacy components, styles, hooks, and constants only after confirming no references with `rg`.
  - Update README and technical docs for the final routes, component organization, scripts, and manual quality expectations.
  - Record the deliberate testing boundary in `docs/testing-and-quality.md`: no CT, VT, or browser automation; focused unit tests only for future non-trivial business logic.
- **Verification:** `yarn lint`, `yarn typecheck`, `yarn build`, plus reference searches for deleted modules.
- **Done when:** No dead redesign code remains, metadata is complete, and documentation matches the implementation.
- **Commit:** `chore: finish portfolio redesign polish`

### Phase 8 — Manual release verification

- **Goal:** Demonstrate that the redesign is complete across routes, inputs, themes, and viewport sizes.
- **Changes:** Fix only issues discovered by the verification matrix; do not introduce new redesign scope.
- **Verification:**
  - Run `yarn lint`, `yarn typecheck`, and `yarn build`.
  - Test Home, About, Skills, Projects, Contact, 404, and router-error behavior.
  - Test widths near 320, 375, 768, 1024, and 1440 pixels.
  - Test light/dark mode, mobile navigation, keyboard-only navigation, visible focus, external links, CV download, reduced motion, image fallbacks, and contact pending/error states.
  - Verify EmailJS success with valid test credentials when available; otherwise mark it as a post-configuration gate while confirming the missing-config error path.
  - Confirm `/experience` no longer resolves as a portfolio page.
- **Done when:** All automated checks pass, no horizontal overflow or inaccessible interaction remains, and the manual matrix has no unresolved redesign defects.
- **Commit:** `fix: address portfolio redesign qa findings`

## Phase dependencies

| Phase | Depends on | Blocks | Parallel with | Dependency |
|---|---|---|---|---|
| 0 | None | None | None | Preserves the handoff and cleans stale documentation. |
| 1 | None | 2–6 | 0 | Defines the shared visual and interaction contracts. |
| 2 | 1 | 7–8 | 3–6 | Establishes the final reference implementation. |
| 3 | 1 | 7–8 | 2, 4–6 | Uses shared primitives but is otherwise page-local. |
| 4 | 1 | 7–8 | 2–3, 5–6 | Uses shared primitives and verified content. |
| 5 | 1 | 7–8 | 2–4, 6 | Uses shared primitives and replaces legacy interaction. |
| 6 | 1 | 7–8 | 2–5 | Uses shared primitives and finalizes route behavior. |
| 7 | 2–6 | 8 | None | Cleanup and docs require the final implementation shape. |
| 8 | 2–7 | None | None | Validates the integrated redesign. |

## Assumptions

- The app remains a static React/Vite portfolio with EmailJS as its only external application integration.
- Existing project screenshots, CV, social links, and verified portfolio facts remain authoritative.
- Unsupported business metrics are omitted rather than represented by placeholders.
- Manrope is installed through Yarn and bundled locally rather than loaded from a third-party font CDN.
- Automated browser testing is deliberately out of scope for the current personal-project size.
- The plan file is local-only because `/.tmp/` is ignored; committed documentation remains under `AGENTS.md`, README, and `docs/`.
