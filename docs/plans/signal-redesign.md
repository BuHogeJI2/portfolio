# SIGNAL — From the approved prototype to the portfolio

## Overview

**Design review · 29 December 2026**

**Home and the prepared answer experience are approved.** The React app still serves the previous portfolio.
The next design work covers the rest of the site and what visitors see when a real agent answers.

Dmitry Demidovich wants to show how he builds software with agents. A visitor should be able to see a
project, understand a decision Dmitry made, and check the evidence. A second path leads straight to his
work, experience, CV and contacts. Both paths should remain useful when the live service is unavailable.

**How it works**

- One English, light, mobile-first Home screen invites visitors to type or pick one of three questions.
  The dot wave responds to input and becomes an illustration inside the answer workspace.
- Suggested questions open prepared answers immediately. A visitor can select a project, explore the
  workflow or move through the career timeline, then ask a follow-up in context.
- New questions go to a live agent backed by Dmitry’s harness, the software that runs the model and
  its tools. Visitors can see which sources and tools a real answer used.
- **Develop the harness in parallel with the portfolio.** Use prepared answers for app reviews.
  This plan targets one public launch with the live service. An earlier public preview would need a
  separate decision.

**Delivery sequence**

0. **Approved prototype** — complete. Keep it as the reference for interaction and visual quality.
1. **Foundation and routing** — bring the design system into the current app and test direct links.
2. **Content and answer contract** — agree on public facts and the data exchanged with the harness.
3. **Home and motion** — bring the approved screen, wave editor and input into React.
4. **Prepared workspace** — deliver the three interactive answers and navigation without a model.
5. **Standalone pages** — complete Work, project pages, About, contact access and recovery pages.
6. **Live answers** — connect the parallel harness, including limits, interruptions and fallback.
7. **Runtime Inspector** — show what happened in a real run.
8. **Release verification** — verify the complete experience on devices and the hosting preview.

**For the designer** — start with the [open decisions](#designer-review) and the
[interaction details](#approved-experience). The [implementation plan](#execution-details) follows.
Recommendations in the review are proposals. Dmitry will confirm the choices after the review.

## Designer review

### Two product decisions

**D1 · Should visitors be able to inspect every block at launch?** Decide before phase 5.

The original concept had one “Inspect this site” switch for all sections. The approved header now contains
only the name, Work and About. A global switch would change that hierarchy on every screen.

- **Recommendation** — defer the global switch. Put evidence links beside relevant claims and the
  Runtime Inspector beside live answers. Keep author and source records for each significant block.
- **Alternative** — include the site-wide switch. Show where it lives at 320 px and on desktop, how
  someone discovers and exits it, and one expanded example on a project page. Keep details in the
  reading flow on phones. Show the source, text author, code author and reason for a decision.
- **Decision test** — can a visitor check who made a project and how it works without confusing that
  information with the steps the agent took to answer a question?

**D2 · What should happen when someone wants to contact Dmitry?** Decide before phase 5.

The current site has a separate contact form using EmailJS. The prototype offers Email and social links
in the footer. The header has no Contact item.

- **Recommendation** — use direct contact links only. Keep Email and a copyable address close to the
  CV and social links so visitors without a mail app can still reach Dmitry. Agree where old links land.
- **Alternative** — keep a dedicated Contact page for people who prefer sending a message on the site.
  Show its entry point, form labels, validation, sending, success, failure and direct email fallback.
- **Decision test** — can someone reach Dmitry from Home, a case study and a failed agent request
  without asking the agent? Keep the existing route and form working until the decision is confirmed.

### Screens and states still to design

Use the approved Home and workspace as the starting point. Please annotate what changes between
phone and desktop. A reference pair at 390 × 844 and 1440 × 900 plus notes on narrow and short screens
is enough where the layout scales predictably.

| ID | Question for the designer | Suggested direction and requested example | Needed by |
| --- | --- | --- | --- |
| D3 | How should Work differ from the quick project answer? | Try a compact index with role, outcome and a clear link. Show one open-source case with proof and one travel case with limited imagery. Include the return path and a contextual question. | 5 |
| D4 | How should About tell the story without repeating the timeline interaction? | Lead with current work, then career, technologies and CV. Show how to reach contacts and return to the workflow answer. Indicate whether a portrait helps. | 5 |
| D5 | How will visitors know what happens when they type? | Show Home with live service available and unavailable. Keep “Prepared answers” associated with suggestions. Show the label for a live answer, where sources appear and how to identify a reused answer if caching is enabled. | 6 |
| D6 | What happens during a long answer or a follow-up? | Start with one active answer and Back to revisit earlier ones. Compare a compact previous-question summary if context gets lost. Show project context, long text, a text-only answer, keyboard open, Stop, interrupted text, Retry and a limit reached. | 6 |
| D7 | How much run detail belongs on screen? | Show a collapsed entry on a live answer and an expanded timeline on mobile and desktop. Include one tool, an unavailable metric and a failure. Make closing it return to the same reading position. | 7 |

**What to bring back** — a choice and rationale for D1 and D2, annotated layouts for D3–D7, and any
proposed departures from the approved interactions below. For each departure, name the visitor problem
it solves. If a decision stays open, pause the affected feature and continue independent work.

### Walk through these scenarios

1. **A visitor with 30 seconds** opens Home on a short phone, finds Work, checks a project result,
   gets the CV and reaches Email. No question is required.
2. **An engineer** selects Podcast feed, asks “How does it handle failures?”, checks the source,
   goes Back and switches to ai-config. The picture, text, controls and next question agree on the project.
3. **A curious visitor** types a new question, sees the agent consult a source, opens run details,
   then returns to the answer without losing their place. A prepared answer has no run details.
4. **A poor connection** interrupts an answer halfway. The visitor can still read the partial text,
   retry, select a prepared question or leave. No endless animation or lost navigation.

## Approved experience

The December 28 mobile handoff and the final interaction changes are reflected in the
[prototype source](../../prototypes/home/) at `6eadf15`. Its typography, actual spacing,
timing and behavior take precedence over the December 23 concept and early still images.
The prototype uses local answers. Work and About temporarily open related answers there.
The production destinations are described under [Routes](#routes).

### Home

| Area | Preserve |
| --- | --- |
| Header | Static dot mark and **Dmitry Demidovich** link home on the left. **Work** and **About** on the right. Thin rule below the header. |
| Headline | **Building interfaces.**<br>**Engineering**<br>**with agents.** |
| Supporting line | Software engineer building web platforms, developer tools and agentic systems. |
| Signal Field | A single continuous folded surface of black dots. Its silhouette, varying density and asymmetric folds should read even in a still image. |
| Question field | Full-width bordered field with the animated mark, persistent **Ask the agent** label, editable text and an Ink square with a light upward arrow. |
| Suggestions | **Suggested questions** and **Prepared answers** above three full clickable rows with trailing arrows. Three equal columns on desktop. |
| Footer | **CV · GitHub · LinkedIn · Upwork · Email** in that order. Align with the field, allow wrapping and respect the bottom safe area. No divider above it. Allow 24–32 px after content on phones and 32–48 px on desktop. |

Home is one composition. Keep project lists, biography, service status panels and long explanations off
the landing screen. Keep the approved broad role description. A specific job title can still appear in
the relevant career entry.

**Visual rules**

- Paper `#F2F1EC`, Ink `#1A1B19`, Muted `#5D6259`, Control `#62665D`, Line `#D4D6CE`,
  Signal `#C7F04B`. Use lime sparingly for input feedback, accents and fills with dark text. Keep a
  high-contrast boundary for focus. Avoid lime text on Paper and colour-only status changes.
- Inter Tight for display, Inter for body and controls, IBM Plex Mono for small technical labels.
  The headline uses weight 650, line height 1.02 and tracking −0.035 em. Preserve the three deliberate
  lines at standard sizes and allow wrapping with larger text. Use crisp edges, small radii, thin rules
  and open space. Avoid decorative gradients, shadows and grids of heavy cards.
- Start with 16–24 px side margins on phones, 32 px at tablet width, 48–64 px on desktop. At about
  1024 px the intro sits left and wave right, with the input spanning both below. Below that, stack
  intro, wave and controls. On short screens move the controls ahead of the wave if needed.
  Target a complete first interaction at 390 × 844. Allow natural scrolling at 320 × 568.
  Never shrink text or touch targets to force everything into one viewport.

### Input, glyph and wave

| State | Visible behavior |
| --- | --- |
| At rest | Keep the 7 × 7 diagonal mark static in the header and favicon. The large surface moves visibly within the first few seconds without hover. Preserve layered folds and the quiet monochrome sweep about every eight seconds. |
| Pointer or touch | Disturb nearby dots, then settle smoothly. A vertical swipe still scrolls the page. Keyboard focus on questions also gets feedback. |
| Empty field in focus | The surface gathers and a lime point appears. The small mark inside the field spreads into an X, then pulses gently. Keep the 3 px lime ring around the dark field border. |
| Typing | The small mark becomes a ring with a ripple on input. The lime point travels across the surface, reversing every 50 characters. Ripples start from its current position. Keep the final softer strength, at most four overlapping ripples. |
| Blur or clear | Clearing while focused restores the waiting mark. On blur restore the diagonal mark and let the wave settle. Keep unsent text during layout changes. |
| Editing the wave | “Open the wave” reveals the draggable mesh, **Dots** range, actual dot count, **Shuffle** and **Done**. Pause typing effects. Save the shape locally on close or page exit. **Reset** restores the original and clears the saved shape. |
| Reduced motion | Use still states, immediate transitions and a clear focus indicator. Keep all controls, text and links usable without animation or Canvas. |

- Keep the label visible. Placeholders are **Ask about his work** on phones,
  **Explore projects, experience or ideas…** on wider screens and **Ask a follow-up** in the workspace.
- Use one editable field, growing from one to four lines with internal scrolling after that. Keep
  200 characters as the prototype baseline. The submit button is 44 × 44 px on phones and 50 × 50 px
  on desktop, with accessible name **Send question**.
- Enter sends, Shift+Enter adds a line, and Enter during input method composition confirms text only.
  Ignore whitespace-only and duplicate submissions. Keep the caret and send action above the keyboard.
  Do not rearrange Home while typing, while there is a draft or while the editor is open.
- Focus and typing indicate **visitor activity**. Reserve processing, tool and completion feedback
  for actual agent events.

### Prepared workspace

**Opening and leaving.** The wave contracts to the mark by the question and opens into a dot
illustration. The first transition takes about 1.24 seconds with overlapping movements. Repeat at half
the duration. Render the answer immediately and accept input throughout. Direct entry needs no opening
animation. A second question replaces the answer in place. The return movement restores the Home wave,
including a saved custom shape.

**Reading.** Show **Portfolio** with a back arrow, **Prepared answer**, the question, controls, text,
proof links and illustration. On phones and portrait tablets use a full-screen dialog with a sticky
return bar, locked background and its own scrolling. Keep the answer before the smaller picture.
On desktop keep the shell visible, with controls and text left and a larger animated figure right.
Below the answer, reuse the field and show the other two suggested questions. A free-form answer
can offer all three. No fixed sequence, autoplay or restart controls.

**The three suggestions, in order**

1. **What has Dmitry built?** Open **Podcast feed** first, with **ai-config** alongside as a selectable
   project. Show one project at a time with role and stack, title, **Problem**, **Contribution**,
   **Result** and proof. Change text, links and illustration together.
   - Podcast feed turns YouTube lectures into a podcast. Use animated audio bars, **Listen** and
     **Source**. The expandable failure example explains the check against up to three previously
     published short episodes before charging a retry to the new video. Link to the actual check.
   - ai-config distributes shared instructions and skills to Claude Code and Codex. Use the sync
     illustration, **Source** and **See it at work** leading into the workflow.
2. **How does he work with agents?** Keep **Context → Plan → Scope → Review → Verify** directly
   selectable, with the current step, number, a concrete action and a matching picture. Link to shared
   rules and an actual plan. The optional Review example links the cookie validation fix and tests.
   Show where Dmitry checks findings and makes the final decision.
3. **What is his experience?** Start at **Now** with the travel platform migration and **CV (PDF)**.
   A manual year control visits telecom (2014–2018), procedural cities (2017–2021) and travel search
   and booking at GP Solutions (since 2021). Preserve overlapping dates. Scrubbing through the city
   period grows the illustration. **Grow another city** generates another composition.

The earlier “How does he solve complex problems?” section felt artificial. Keep it retired, including
“The hard parts” as a separate destination. Explain hard decisions where a visitor can check the evidence,
such as the download check, cookie validation or a verified migration decision.

### Answer behavior across the two modes

| Situation | What the visitor should get |
| --- | --- |
| Suggestion or equivalent typed question | Same prepared answer and controls, available without a model call. Keep the visitor’s own wording for the current visit. |
| Project follow-up | Carry the selected project into “How does it handle failures?” and the next relevant question. Switching projects changes context. An explicit new topic takes priority. |
| No matching prepared content in preview | Say that there is no prepared answer. Offer a suggestion and direct contact. The prototype’s keyword matching is a demonstration. |
| New question with live service | Give the question to the harness. Show a distinct live label, interruptible progress, readable text as it arrives, relevant public sources and only supported visuals. Text alone is a complete answer. |
| Missing evidence or unrelated request | Say what is unknown or outside the portfolio. Offer a related topic or contact. Never invent roles, metrics, prices or availability. |
| Cancel, interruption or timeout | Stop active feedback. Keep any partial text marked incomplete. Offer an explicit retry and a way out. Never resubmit automatically on navigation. |
| Service unavailable or over budget | Explain the limitation before inviting another live request. Keep prepared questions, Work, About and contacts available. Avoid an empty disabled screen. |

Write in English about Dmitry in the third person. The agent can explain its own limits. It cannot
speak for Dmitry or promise dates. Show the real origin of each answer. A reused response, if supported,
must never appear to be a fresh run.

## Execution details

### Context

- Work on `ai-harness-redesign`, based on `develop` at `7d7b535` (1.3.0). The rejected radio exploration
  stays on `radio-redesing`. Keep the [prototype](../../prototypes/home/) available for side-by-side
  comparison. From the repository root run `yarn vite prototypes/home --host 127.0.0.1 --port 5180`.
- The prototype is standalone TypeScript and Canvas 2D. The portfolio is React 19 in StrictMode,
  Vite 6, TypeScript, React Router 7, Tailwind 3 and Motion. EmailJS handles the form. There is no
  existing live agent backend in this app.
- Current entry points are `src/index.tsx`, `src/app.tsx` and `src/routes.tsx`. Current content sits
  under `src/components/pages/`. Use the existing page and shared component boundaries.
- Hosting is managed separately on Vercel. On December 23 direct requests for About, Skills and
  Projects returned 404 and the domain redirect conflicted with the canonical URL. Recheck on preview.

### Non-goals

Keep dark mode, public Playground, Notes, Command Palette, site search, Job Match, Context Explorer,
“Break the agent”, a public JSON API and MCP out of this release. The small wave editor stays on Home.
There is no need for a vector database, multi-agent runtime or general event framework. Harness internals
belong in its own project. Keep the current site framework and testing scope.

### Decisions & rationale

- The prototype settled the hero, input, editor and prepared workspace together. Port that interaction
  before extending it. A new field generator, separate tuning page and guided tour would repeat work
  and risk losing the approved feel.
- The free-text field is part of Home from the start. Prepared answers make it useful during development
  and outages. The old sequence delayed input until a second release.
- Project proof carries the story. Podcast feed and ai-config have concrete examples visitors can verify.
  Show the harness prominently once its public behavior and claims can be demonstrated.
- Record authorship with the content while it is known. D1 determines its presentation. The Runtime
  Inspector answers a separate question about one live run and remains in scope either way.
- Separate the app from the harness through a small, shared event contract. This allows parallel
  development and a real integration check before launch. The portfolio owns layout and motion.
  The harness owns model execution and tool use.

### Working assumptions to confirm

The route names below, the 200-character production limit and keeping typed conversations only in memory
are proposed defaults. Confirm them at the checkpoints below. The prototype saves submitted wording in
browser history state. Review that behavior before using real visitor questions. Keep local wave
preferences separate from conversation data.

### Routes

| Address | Expected behavior |
| --- | --- |
| `/` | Home. The brand always gives a path back here. |
| `/explore/built`, `/explore/agents`, `/explore/experience` | Shareable prepared answers. A fresh visit opens the default selection, with a working Portfolio action. |
| `/ask` | Transient free question. Keep text out of URLs, page titles, analytics and logs. A fresh visit without context returns to the Home field with suggestions. Exclude from indexing and the sitemap. |
| `/work`, `/work/:slug` | Work index and known case studies. Unknown slugs return the real 404. |
| `/about` | Career, technologies, CV and contact path. |
| `/contact` | Keep working until D2. Retain the form or redirect to the agreed reachable contact location. |
| `/projects`, `/skills`, `/explore/problems` | Redirect respectively to `/work`, `/about`, `/explore/built`. |
| Unknown paths, including `/experience` | Real 404 with recovery links. A route rendering error gets a separate recovery view. |

Let React Router own navigation and scroll restoration. Preserve a new history entry for each question,
without creating one for every year or tab change. Back and Forward restore the relevant selection and
scroll. **Portfolio** and Escape close the workspace in one action to a safe in-site origin, falling back
to Home on direct entry. Return focus to the opener without reopening the phone keyboard. Move focus to
the question when an answer opens. Keep focus inside the mobile dialog and make the background inert.

### Parallel harness work

The harness can start immediately in its own project. Use a local demo and sample public facts while
the portfolio defines the contract. **Phases 3–5 do not wait for a running model. Phase 6 needs both
a working workspace and a compatible harness.**

| Checkpoint | Harness deliverable | Portfolio deliverable | How to check the handoff |
| --- | --- | --- | --- |
| H1 · During phases 1–2 | A command-line run with a replaceable model adapter, one read-only tool and streamed events. Use a local substitute until provider access is agreed. | Public content IDs, sample questions and event examples for success, failure and cancellation. | Replay the same examples through the app reducer. Agree on the version, payloads, ordering and cancellation behavior before building both sides further. |
| H2 · Alongside phases 3–5 | Bounded execution, validated tools, cancellation, safe telemetry, usage accounting and an agreed version for integration. | A working prepared workspace, text fallbacks and a server-side adapter boundary. | Run a project question and a follow-up against the agreed public data. Check missing evidence, unsupported blocks, partial streams and stale events. |
| H3 · Phases 6–8 | A pinned compatible runtime, measured answer quality and tested cost controls. | Live UI, Inspector and a working prepared fallback. | Verify an actual run end to end on preview, disable the service, then restore it. Resolve incompatibilities before release. |

**Contract for phase 2**

- One question entry point accepts a question, explicit public context IDs and a cancellation signal.
  A prepared question or an agreed alias resolves locally. Other questions use the live adapter when
  available. Do not copy broad keyword guesses from the prototype into production answer selection.
- Agree on a versioned envelope with run ID, sequence, origin, event type and typed payload. Cover start,
  text, an allowed visual block, safe status or tool information, source references and exactly one
  terminal outcome of completed, failed or cancelled. Keep prepared, live and any cached origins distinct.
- The reducer ignores duplicate, superseded and post-completion events. Detect missing sequence entries
  and treat a broken stream as incomplete. A replacement question or closing the workspace cancels the
  active run. Back restores available results without spending money again.
- Render a small set of known blocks by ID, such as project selection, workflow, timeline and source
  links. Validate public references and provide a text fallback. Reject arbitrary model HTML, code,
  URLs and component names. Map interface actions and run events to visual states separately.
- Start with read-only public tools for projects, project details, experience, workflow, site behavior
  and contact links. Keep general harness code independent of this portfolio.

### Requirements for every phase

- Use Yarn 4.12.0. Run `yarn lint`, `yarn typecheck` and `yarn build` for app changes. There is no
  test script today. Add `yarn test` with the first non-trivial pure logic in phase 2, then run it
  as well. Limit tests to reducers, validators, parsers and mappings. Keep UI checks manual under
  [testing and quality](../testing-and-quality.md).
- Check affected layouts at 320 × 568, 390 × 844, 430 × 932, 768 × 1024, 1024 × 768 and 1440 × 900.
  Check landscape, 200% zoom, text enlargement, wrapping and safe areas. No horizontal page scroll.
  Aim for 44 × 44 px controls. No action may depend on hover.
- Test keyboard order, visible focus, proper names and selected states, Escape and screen reader feedback.
  Announce meaningful status changes without reading each streamed token. Use legible contrast, text
  alternatives and reduced motion. Reserve graphics space before loading. Pause work off screen and
  when the tab is hidden.
- Verify direct navigation, Back, Forward, reload, missing data and service failure for each affected
  path. Keep existing routes useful during migration. Add the manual scenarios to the testing guide as
  the corresponding features land. Update project structure and styling guidance when they change.

### Phases

#### Phase 0 — Approved prototype

**Complete** in `6eadf15` on the redesign branch. Use [styles](../../prototypes/home/styles.css),
[navigation and transitions](../../prototypes/home/main.ts), [the field](../../prototypes/home/field/),
[illustrations](../../prototypes/home/display/) and [prepared answers](../../prototypes/home/workspace/answers.ts)
as references. Keep it runnable until production parity is verified. Approval covers the prototype look
and interactions. Device testing, production routing, factual review and live service checks remain.

#### Phase 1 — Foundation and routing

- Bring the approved tokens into `src/styles/tailwind.css` and `tailwind.config.js`. Self-host the three
  fonts with their licences. Replace Manrope, the background treatment, dark boot script, theme provider,
  toggle and theme-dependent avatar styling. Update the shell, shared primitives, header and footer.
  Keep existing routes readable and reachable until their replacements work.
- Trial prerendering a Home and a detail route. Compare compatible React Router tooling with a small
  Vite build script. Check actual HTML, route metadata, client hydration and direct requests. Record
  the selected approach in the project structure guide. Keep browser globals out of module startup.
- **Done when** all current routes pass the common checks, theme code is gone, and the trial renders
  readable content without JavaScript and hydrates without warnings.
- Suggested commit — `feat: add SIGNAL visual foundation`

#### Phase 2 — Content and answer contract

- Add typed public records under `src/content/`. Reuse them across pages, prepared answers and tools.
  Each meaningful section, case or answer block carries `source`, `textAuthor`, `codeAuthor` and optional
  `note` and `links`. Authors are `dmitry`, `agent`, `both` or `not-recorded`. Keep private review notes
  out of public data. Dmitry approves the facts and credit before publication.
- Implement event types, the pure reducer, prepared resolver and field state mapping in `src/agent/`.
  Add focused unit tests with a compatible Vitest version and a real test script. Use H1 to check the
  boundary. Keep prepared answers independent of the harness package.
- **Done when** missing provenance fails type checking and sample runs cover aliases, project context,
  cancellation, duplicates, gaps, stale events and invalid blocks. Confirm the shared contract with H1.
- Suggested commit — `feat: define portfolio content and agent events`

#### Phase 3 — Home and motion

- Adapt the existing field, glyph, morph and display code into `src/visual-engine/`. Preserve the
  18 × 13 fitted mesh, default 50–72 columns, custom 8–110 columns, pixel ratio capped at 2 and
  52 × 52 illustration grid. Validate saved `signal-wave` data. Corrupt or blocked storage must leave
  a usable default or session-only wave.
- Build the approved Home in `src/components/pages/home/` with the new favicon and a reusable question
  field. Keep it on an internal preview until phase 4 gives every question a working destination.
  Exercise input and submission against the local resolver during development.
- Create canvases after mount. Measure again after revealing a hidden view. Skip zero-sized draws and
  invalid radii. Clean up animation frames, observers, listeners, timers and transition callbacks on
  unmount, interrupted transitions and StrictMode remounts. Resume only one loop per visible surface.
- **Done when** a side-by-side comparison matches the approved Home. Type through 50, 100, 150 and
  200 characters, delete and paste. The point reverses repeatedly and never sticks. Try the editor,
  reload, Reset, blocked storage, a keyboard resize, reduced motion and a hidden tab.
- Suggested commit — `feat: bring the SIGNAL home screen into React`

#### Phase 4 — Prepared workspace

- Connect Home and the three explore routes using `src/components/agent/` and `src/agent/blocks/`.
  Implement the approved controls, evidence, display transitions, contextual follow-ups and honest
  fallback. Share the question field. Keep preview labels accurate while live answers are unavailable.
- Check **Podcast feed → Portfolio → reopen → ai-config → Podcast feed** repeatedly. The right-hand
  animation must restart and match each selection. Repeat mid-transition, after a hidden tab, on
  rotation and with a saved wave. Verify that a canvas hidden at zero size cannot freeze later figures.
- **Done when** all three questions, typed variants, a contextual follow-up, an unknown question,
  direct entry and history restoration work by touch and keyboard. Verify focus, scrolling and
  interrupted transitions on iPhone Safari and Android with the keyboard open.
- Suggested commit — `feat: add interactive prepared portfolio answers`

#### Phase 5 — Standalone pages

- Apply D1–D4. Use `src/pages/`, `src/components/pages/` and `src/routes.tsx` for the index, case
  studies, About, the agreed contact path, redirects, 404 and route recovery. Connect the header to
  actual pages. Keep CV, contacts and proof accessible independently of the workspace.
- Each full case covers the problem, Dmitry’s role, contribution, relevant use of agents, decisions,
  limits, result and evidence. Lead with Podcast feed (`sybarite-feed`) and `ai-config`. Cover SIGNAL
  itself and the harness at their true stage. The abandoned radio direction can illustrate a decision.
  Include `prompt-helper` and `learn` as supporting work where evidence exists.
- Consolidate the six similar travel entries into one production case. Use approved facts on search,
  filters, maps, booking and migration. Omit private code, sensitive details, unapproved screenshots
  and performance claims without a source, measurement method, attribution and permission.
- Keep About consistent with the timeline. Check dates, technologies, the current role, public profiles
  and `public/files/cv_demidovich_2026.pdf`. If keeping EmailJS, preserve configuration and verify
  pending, success with test credentials, missing configuration and failure states.
- If D1 includes global Inspect, add a separate reversible change once the affected blocks exist.
  Preserve the switch across routes, show inline details and link to public sources at the build commit.
  Describe the actual mesh, dot count and state. Check coverage on every page and prepared block.
- **Done when** old links resolve correctly, approved facts agree across both paths, unknown slugs
  return 404 and recovery links work. Remove replaced constants, pages and unused assets only after
  checking references. Keep EmailJS until D2 is implemented.
- Suggested commit — `feat: add SIGNAL work and profile pages`

#### Phase 6 — Live answers

- Apply D5–D6. Connect the pinned harness through a server function on Vercel and one client adapter.
  Keep provider credentials server-side. Validate requests, tool inputs, content IDs, source links
  and visual blocks. Send only the minimum context approved for the active question.
- Implement streaming, cancellation, retry and the fallback states above. Stop work on the server
  where supported. Enforce per-visitor and concurrent limits, input length, timeout, steps, tool calls,
  token limits and a monthly cap that holds under simultaneous requests.
- Compare candidate models on the same questions about work, experience, a selected project, unknown
  facts, unrelated requests and attempts to override instructions. Agree measurable targets before
  choosing the model. Check factual support, tool selection, valid output, latency and cost.
- **Done when** H2 integrates, quality targets pass and a small concurrent test budget cannot be
  exceeded. Check missing keys, cancellation, network loss and provider failure. Verify no credentials
  or private inputs appear in the client build, URLs or diagnostic output.
- Suggested commit — `feat: connect the live portfolio agent`

#### Phase 7 — Runtime Inspector

- Apply D7 in `src/components/agent/runtime-inspector.tsx`. Show the ordered events of the selected
  live run, safe tool summaries, sources, timing, outcome, available token counts and errors. Omit
  unavailable values. Explain that this shows program activity. Keep the answer readable when expanded.
- Filter server-side before transmission. Exclude prompts, hidden reasoning, private data, secrets,
  raw tool payloads and internal error traces. Static evidence links stay available separately.
- **Done when** a completed, failed and cancelled run match the safe server records. Inspect actual
  network responses. Check mobile expansion, focus return and the absence of run details on prepared
  or reused answers. This phase works with either D1 choice.
- Suggested commit — `feat: show live agent activity in the runtime inspector`

#### Phase 8 — Release verification

- Generate static HTML for public known pages and prepared deep links. Verify unique titles,
  descriptions, canonical host, social images, light theme colour, sitemap, structured data and
  `public/llms.txt`. Exclude transient questions, internal previews and private context.
- On a Vercel preview, check the actual response body and HTTP status for each route, old address,
  missing slug and unknown URL. Check domain settings separately. Verify server streaming, budgets,
  keyboard behavior, screen reader feedback, real phone performance and every designer walkthrough.
- Target LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1. Test on a weaker device or with CPU slowdown.
  Use lab measurements to find regressions and confirm with field data when there is enough traffic.
- Update `README.md`, `AGENTS.md`, `docs/project-structure.md`, `docs/code-style.md` and
  `docs/testing-and-quality.md` to match the shipped app. Document how to disable live requests
  while retaining prepared content and how to restore the previous deployment.
- **Done when** common checks, device review, H3, public content sign-off and preview checks pass.
  Dmitry approves publication separately. Do not infer release readiness from prototype approval.
- Suggested commit — `feat: prerender SIGNAL pages and add release metadata`

### Phase dependencies

| Phase | Needs | Enables | Can run alongside | Reason |
| --- | --- | --- | --- | --- |
| 0 | Complete | 1, 2 | H1 | Sets the verified interaction reference. |
| 1 | 0 | 3, 5, 8 | 2, H1 | Provides shared styles, shell and the rendering trial. |
| 2 | 0 and H1 contract review | 3, 4, 5, H2 | 1, H1 | Provides shared facts, IDs, local answers and compatible event examples. |
| 3 | 1, 2 | 4 | 5, H2 | Provides the field, composer and transition lifecycle. |
| 4 | 2, 3 | 6 | 5, H2 | Supplies a functional workspace and fallback. |
| 5 | 1, 2, D1–D4 | 8 | 3, 4, H2, 6, 7 | Pages share content and styles. Check cross-links and any global Inspect integration after 4. |
| 6 | 4, H2, D5–D6 | 7, H3 | 5 | Requires real streaming, cancellation and approved service limits. |
| 7 | 6, D7 | 8 | 5 | Requires safe live events. |
| 8 | 1, 5, 7, H3 | Launch decision | Final content review | Tests the combined product on preview. |

### Open questions for Dmitry and engineering

Keep these separate from [D1–D7](#designer-review). Record decisions here as they are made.

| Question | Why it matters | Needed by | How to resolve it if still open |
| --- | --- | --- | --- |
| Which prerendering method works with this router? | Direct links, HTML and hydration depend on it. | End of 1 | Compare the trial builds. Use the small script if router tooling requires a migration and the script passes the same checks. |
| Which claims and assets can be public? Can `hey-gpt` be shown? | Work, answers and tools must agree. The voice assistant is private. | 2 for shared facts, 5 for full cases | Dmitry verifies the sources, role, episode count, permissions and images. Omit unconfirmed details and private projects. |
| Which routes and question history survive reload? | Shareable answers, privacy and Back behavior must agree. | Before 4 | Confirm the route table and in-memory default with Dmitry. Agree what clears a session. Until then use public prepared examples only. |
| Which input limits, context and provider retention are acceptable? | The UI must explain what leaves the device and what survives a request. | Before sending visitor data in 6 | Review provider settings and logging, agree on the minimum context and align client and server limits. Keep live requests disabled until agreed. |
| Which provider, model, quality thresholds and budget? | Affects accuracy, response time, service limits and cost. | Before paid H1 runs and final selection in 6 | Use local examples until access and experiment costs are approved. Compare measured results. Dmitry approves the production cap and provider before enabling live service. |
| Which domain is canonical, `buhogeji.me` or `portfolio.buhogeji.me`? | Redirects, metadata and shared links must agree. | 8 | Recheck Vercel settings and ask Dmitry to choose before publication. |

**Next review** — resolve D1 and D2 first. Review D3–D7 against the four walkthroughs. The foundation,
shared content and harness experiment can proceed independently of those design answers once
implementation is authorized.
