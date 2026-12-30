# SIGNAL — From the approved prototype to the portfolio

## Overview

**Implementation plan · 29 December 2026**

Home and the prepared workspace are approved. The post-prototype review settled the design direction
for the remaining pages and live answers. The React app now uses the SIGNAL shell with the existing portfolio pages.

Dmitry Demidovich wants to show how he builds software with agents. A visitor should be able to see a
project, understand a decision Dmitry made, and check the evidence. A second path leads straight to his
work, experience, CV and contacts. Both paths should remain useful when the live service is unavailable.

**How it works**

- One English, light, mobile-first Home screen invites visitors to type or pick one of three questions.
  The dot wave responds to input and becomes an illustration inside the answer workspace.
- Suggested questions open prepared answers immediately. A visitor can select a project, explore the
  workflow or move through the career timeline, then ask a follow-up in context.
- Work and About are independent pages. Cases link directly to evidence. Email and a copyable
  address replace the contact form once the new contact section works. Global Inspect is deferred.
- On submit, questions outside the prepared set go to a live agent backed by Dmitry’s harness,
  the software that runs the model and its tools. Each live answer has optional run details.
- **Develop the harness in parallel with the portfolio.** Use prepared answers for app reviews.
  This plan targets one public launch with the live service. An earlier public preview would need a
  separate decision.

**Delivery sequence**

0. **Approved prototype** — complete. Keep it as the reference for interaction and visual quality.
1. **Foundation and routing** — complete. The [local trial](../project-structure.md#prerendering-trial) verifies static pages and direct links.
2. **Content and answer contract** — agree on public facts and the data exchanged with the harness.
3. **Home and motion** — bring the approved screen, wave editor and input into React.
4. **Prepared workspace** — deliver the three interactive answers and navigation without a model.
5. **Standalone pages** — complete Work, project pages, About, contact access and recovery pages.
6. **Live answers** — connect the parallel harness, including limits, interruptions and fallback.
7. **Runtime Inspector** — show what happened in a real run.
8. **Release verification** — verify the complete experience on devices and the hosting preview.

**Before launch** — Dmitry still needs to confirm public facts and assets, provider and spending
limits, and the canonical domain. [Design decisions](#design-decisions) guide implementation.
Use the [prototype baseline](#approved-experience) and the [execution details](#execution-details)
to check each phase.

## Design decisions

The December 29 SIGNAL Post-Prototype Review covers D1–D7. Its sketches illustrate layout and states.
Use the approved prototype for sizing and motion. Two refinements carry into the build. Show the
normal service hint on focus and reuse the dot illustrations sparingly on Work and About.

### D1 · Evidence beside the claim

Defer the site-wide Inspect switch. Keep the approved header. Give significant claims a specific
source nearby. For example, **View retry check** opens the relevant lines at a reviewed commit.
Explain Dmitry’s contribution, the team’s role and which decision the evidence supports. For private
work, describe the constraint and verified outcome in public terms. Preserve authorship in the content
model. A claim’s source and the activity of a particular live request serve different purposes.

### D2 · Direct contact

Keep the footer order. **Email** opens a mail draft. Show the approved selectable address and
**Copy email** on About and at the end of full cases. Report success only when copying succeeds.
If copying fails or JavaScript is unavailable, the address remains selectable. Link failed answers
to the same contact section. Make this path usable without a model call.

Keep the existing form until `/about#contact` works from a direct load. Then redirect `/contact`
there and retire the form. Verify the destination with and without JavaScript before removing EmailJS.

### D3 · Work and case studies

- Present a compact list. Each row gives the role or project type, title, outcome and clear destination.
  Start with Podcast feed, ai-config and the consolidated travel case. A full page must add evidence
  or a decision beyond the quick answer. Other projects can have a short entry with a source link.
- On phones, stack role, outcome, decision and proof. On desktop, pair the result with a decision and
  its evidence. Include **All work** and direct links such as **Listen** and **Source**. The private
  travel case can use an approved before/after flow to explain one migration decision.
- **Ask about Podcast feed** opens an empty field scoped to that project. Show the project name and
  focus the field. Only explicit submission sends a question. Closing restores the case, scroll and
  focus, including when the visitor exits before submitting.

### D4 · About and visual continuity

Lead with the approved role description, **CV (PDF)** and **How he works with agents**. The latter
opens `/explore/agents` and closes back to About. Put current responsibilities and dated experience
alongside the bio on desktop and below it on mobile. Keep the 2017–2018 overlap visible. Distinguish
employment from personal projects. Group technologies by use, without ratings. Start without a portrait.
Keep the interactive year control in the prepared answer and the contact block on both About layouts.

Reuse small, relevant dot figures from the workspace for project and career examples. Start with one
active figure per view. Keep the list easy to scan, leave space for the text and use stills for reduced
motion. Drop an illustration if it pushes proof or contact actions out of reach on a small screen.

### D5 · Answer origin and the Home field

- Keep **Prepared answers** tied to suggestions. When live service is available, show “New questions
  go to the live agent when you send them” on field focus. Keep the rest of Home quiet at idle.
  Associate the hint with the field, avoid layout jumps and check it with the keyboard open.
- During an outage, show “Live answers are unavailable. Try a topic below.” immediately on all sizes.
  Keep the field editable. Match explicit aliases locally first. Preserve unmatched wording and offer
  prepared topics and Email. Never send a draft when service returns.
- Label each response **Prepared answer** or **Live answer**. Defer answer caching. If introduced later,
  use **Saved answer** with its date and omit run details. Revisiting an answer via Back costs nothing.

### D6 · Follow-ups, interruptions and limits

Keep one answer visible, labelled with its project when relevant. Add a previous-question line only
when the label leaves the reference unclear. For text-only replies use a narrow reading column and
omit the illustration space. Keep the mobile return bar visible and **Stop** within reach. Avoid
dragging the reader down as text arrives. Offer **Jump to latest** if they scroll away.

| State | What stays on screen | Next action |
| --- | --- | --- |
| Visitor stops | **Stopped** and any partial text | Ask another question or explicitly retry. |
| Connection drops or times out | **Answer interrupted** and any partial text clearly marked incomplete | **Retry** starts a new run with the original context. Also offer Email. |
| Request fails before any text arrives | A short explanation with a clear exit | Offer Retry when available, prepared questions and contact. |
| Usage limit reached | A brief explanation and any existing answer | Hide Retry until allowed. Offer prepared topics, Work and Email. |

### D7 · Runtime Inspector

Place **View run details** on live responses only. Expand **Agent activity** inline on phones and
beside or below the answer on desktop. Show the observed sequence, purpose of each tool, public source,
elapsed time and outcome for that run alone. Omit unknown metrics. Distinguish a client disconnect
from a confirmed server failure. **Hide run details** returns focus to the toggle and preserves the
reader’s position. Cite evidence directly in the answer even with details collapsed.

### Acceptance walkthroughs

Run the first two with local content. Exercise the last two with development fixtures before integration,
then repeat with a real harness on preview. Keep simulated events out of public answers.

1. **Quick visit** — at 320 × 568, open Work, check a result, find the CV and reach an email address
   within about 30 seconds. Repeat with live service disabled and check direct links without JavaScript.
2. **Project follow-up** — open Podcast feed and ask “How does it handle failures?” Resolve it locally,
   check the proof, go Back and switch to ai-config. The next “it” refers to ai-config. Check that the
   old text and artwork are gone and that no run timeline appears for the local answer.
3. **Live request** — submit an unmatched question requiring a source. Expand a real tool event,
   open the source and return to the same paragraph. Repeat with a text-only answer.
4. **Broken stream** — disconnect after the first paragraph, restore connectivity, choose Retry once
   and navigate away. Confirm one new run and no automatic replay. Repeat with a service limit and a
   failure before the first token. Check partial text, visible exits and recovery.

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
  a 200-character limit on the client and server. Show the remaining count near the limit.
  The submit button is 44 × 44 px on phones and 50 × 50 px on desktop, with accessible name
  **Send question**.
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
| Cancel, interruption or timeout | Preserve partial text and apply the D6 recovery action for the specific outcome. Never resubmit automatically on navigation. |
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
  Vite 6, TypeScript, React Router 7 and Tailwind 3. EmailJS handles the form. There is no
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
- Record authorship when creating content so future attribution is accurate. Direct evidence keeps the
  header simple. The Runtime Inspector explains only what happened during a specific request.
- Separate the app from the harness through a small, shared event contract. This allows parallel
  development and a real integration check before launch. The portfolio owns layout and motion.
  The harness owns model execution and tool use.

### Session and privacy

Keep wording, drafts, selections and responses in tab memory only. Store an opaque lookup key in
browser history. The prototype’s practice of writing question text into history state ends here.
Back and Forward restore available entries without replay. On reload, reset public topics to defaults
and replace an empty `/ask` entry with Home. Local wave preferences survive independently.

Send the submitted question and only relevant public IDs. Never transmit drafts on focus or typing.
When IDs alone cannot disambiguate a follow-up, ask for clarification. Verify provider retention,
logging and visitor disclosure before accepting real visitor data.

### Routes

| Address | Expected behavior |
| --- | --- |
| `/` | Home. The brand always gives a path back here. |
| `/explore/built`, `/explore/agents`, `/explore/experience` | Shareable prepared answers. A fresh visit opens the default selection, with a working Portfolio action. |
| `/ask` | Transient free question. Keep text out of URLs, page titles, analytics and logs. A fresh visit without context returns to the Home field with suggestions. Exclude from indexing and the sitemap. |
| `/work`, `/work/:slug` | Work index and known case studies. Unknown slugs return the real 404. |
| `/about` | Career, technologies, CV and contact path. |
| `/contact` | Redirect to `/about#contact` once the destination works on direct load. Preserve the fragment. |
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
| H1 · During phases 1–2 | A command-line run with a replaceable model adapter, one read-only tool and streamed events. Use a local substitute until provider access is agreed. | Versioned public records, stable IDs, sample questions and safe Inspector events for success, failure and cancellation. | Replay the same examples through the app reducer. Agree on the version, payloads, ordering and cancellation behavior before building both sides further. |
| H2 · Alongside phases 3–5 | Bounded execution, validated tools, cancellation, safe telemetry, usage accounting and an agreed version for integration. | A working prepared workspace, text fallbacks and a server-side adapter boundary. | Run a project question and a follow-up against the agreed public data. Check missing evidence, unsupported blocks, partial streams and stale events. |
| H3 · Phases 6–8 | A pinned compatible runtime, measured answer quality and tested cost controls. | Live UI, Inspector and a working prepared fallback. | Verify an actual run end to end on preview, disable the service, then restore it. Resolve incompatibilities before release. |

**Contract for phase 2**

- Publish one reviewed content export with a version and stable IDs shared by pages and tools. Keep
  the event protocol version separate. Resolve source IDs to approved public links only. Check both
  versions at integration and fall back to prepared answers on incompatibility.
- One question entry point accepts a question, explicit public context IDs and a cancellation signal.
  A prepared question or an agreed alias resolves locally. Other questions use the live adapter when
  available. Do not copy broad keyword guesses from the prototype into production answer selection.
- Agree on a versioned envelope with run ID, sequence, origin, event type and typed payload. Cover start,
  text, an allowed visual block, safe status or tool information, source references and exactly one
  terminal outcome of completed, failed or cancelled. Define the safe fields for D7 in H1. A lost
  connection can leave the client without a terminal event. Record that interruption locally.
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
- Check the current router mode first. Trial prerendering Home, one case and one prepared route using
  representative content. Prefer compatible built-in routing support. Try a small Vite build script
  if that requires a framework migration. Check HTML without JavaScript, route metadata, hydration,
  redirects and a true HTTP 404 on preview. Record the approach in the project structure guide.
  Keep browser globals out of module startup.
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
- Prepare development fixtures for D5–D7 with H1. Include text-only output, a tool with a source,
  missing metrics, Stop, interrupted streams, service limits and an unavailable provider. Rehearse
  the states in an internal preview during phases 3–5 before connecting a paid model.
- **Done when** the export excludes private notes, missing provenance fails type checking and
  sample runs cover aliases, project context, cancellation, duplicates, gaps, stale events and
  invalid blocks. Confirm the shared contract and content version with H1.
- Suggested commit — `feat: define portfolio content and agent events`

#### Phase 3 — Home and motion

- Adapt the existing field, glyph, morph and display code into `src/visual-engine/`. Preserve the
  18 × 13 fitted mesh, default 50–72 columns, custom 8–110 columns, pixel ratio capped at 2 and
  52 × 52 illustration grid. Validate saved `signal-wave` data. Corrupt or blocked storage must leave
  a usable default or session-only wave.
- Build the approved Home in `src/components/pages/home/` with the new favicon and a reusable question
  field. Keep it on an internal preview until phase 4 gives every question a working destination.
  Exercise input and submission against the local resolver. Preview both D5 service states with
  fixtures. Check the focus hint, remaining count and outage message with the keyboard open.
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
  fallback. Share the question field. Verify local aliases, including the project-specific retry
  question. Check that the question, draft and answer never appear in history state or the URL.
  Preview D6 and D7 with labelled fixtures outside the public experience. Validate focus, scrolling,
  cancellation and recovery before integration.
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
- Implement D3 and D4 with small dot illustrations. Confirm current responsibilities, overlapping
  dates, public profiles, technology groups and `public/files/cv_demidovich_2026.pdf`. Check the
  contextual question on each full case and the workflow link on About once phase 4 is ready.
- Apply D2 in order. Render the selectable address in static HTML, test copy success and failure,
  verify the direct destination, then switch the redirect and remove the form. Update recovery links,
  EmailJS-only configuration, dependencies, setup instructions and testing guidance together.
- **Done when** the first two walkthroughs pass, case and About returns restore the right position,
  contact links work without JavaScript and public facts match on both paths. Verify redirects,
  404 and recovery. Remove replaced constants, pages and unused assets after checking references.
- Suggested commit — `feat: add SIGNAL work and profile pages`

#### Phase 6 — Live answers

- Apply D5–D6. Connect the pinned harness through a server function on Vercel and one client adapter.
  Keep provider credentials server-side. Validate requests, tool inputs, content IDs, source links
  and visual blocks. Send only the minimum context approved for the active question.
- Implement streaming, cancellation, retry and D5–D6 fallback behavior. Stop work on the server
  where supported. Enforce per-visitor and concurrent limits, the 200-character cap, timeout, steps,
  tool calls and token limits. Validate provider retention and logging before using visitor data.
- Reserve the maximum possible request cost atomically against the monthly cap before starting
  a paid run. Refuse requests that exceed the remaining allowance. Reconcile actual usage once
  known, including stopped and interrupted runs. Keep reservations for uncertain charges until
  reconciled. A browser disconnect alone does not establish that billing stopped.
- After spend approval, compare two low-cost candidates on the same 30 questions. Include known
  facts, ambiguous follow-ups, unsupported claims, unrelated topics and attempts to override the
  instructions. Test interrupted delivery separately with the same inputs. Score grounding, tool
  choice, correct refusals and usefulness. Compare time to first useful text and cost per accepted
  answer. Exclude local matches from model scoring so they cannot inflate the result.
- **Target for evaluation** — at least 27 acceptable answers out of 30, zero invented claims on
  the test set and valid rendered blocks throughout. Review failures before selecting a model.
- **Done when** H2 integrates, the agreed quality thresholds pass and simultaneous requests cannot
  exceed a small test cap. Check missing keys, cancellation, retries, provider failure, dropped
  connections and reconciliation. Verify no secrets in client files or questions in URLs and logs.
- Suggested commit — `feat: connect the live portfolio agent`

#### Phase 7 — Runtime Inspector

- Apply D7 in `src/components/agent/runtime-inspector.tsx`. Show the ordered events of the selected
  live run, safe tool summaries, sources, timing, outcome, available token counts and errors. Omit
  unavailable values. Explain that this shows program activity. Keep the answer readable when expanded.
- Filter server-side before transmission. Exclude prompts, hidden reasoning, private data, secrets,
  raw tool payloads and internal error traces. Static evidence links stay available separately.
- **Done when** a completed, failed and cancelled run match the safe server records. Inspect actual
  network responses. Check mobile expansion, focus return and the absence of run details on prepared
  answers. Repeat the live and interrupted walkthroughs on preview with actual events.
- Suggested commit — `feat: show live agent activity in the runtime inspector`

#### Phase 8 — Release verification

- Extend static HTML coverage from About to all public pages and prepared deep links. Verify unique titles,
  descriptions, canonical host, social images, light theme colour, sitemap, structured data and
  `public/llms.txt`. Exclude transient questions, internal previews and private context.
- On a Vercel preview, check the actual response body and HTTP status for each route, old address,
  missing slug and unknown URL. Verify the canonical host redirects preserve paths and the contact
  fragment reaches the address. Run all four walkthroughs. Verify server streaming, budgets,
  keyboard behavior, screen reader feedback and performance on real phones.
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
| 4 | 2, 3 | 5 final checks, 6 | 5, H2 | Supplies the workspace for case and About returns, plus the prepared fallback. |
| 5 | 1, 2 and 4 for final checks | 8 | 3, 4, H2, 6, 7 | Pages can start with shared content and styles. Verify contextual questions and returns after 4. |
| 6 | 4, H2 | 7, H3 | 5 | Requires real streaming, cancellation and approved service limits. |
| 7 | 6 | 8 | 5 | Requires safe live events. |
| 8 | 1, 5, 7, H3 | Launch decision | Final content review | Tests the combined product on preview. |

### Open questions for Dmitry and engineering

These checkpoints cover engineering trials and owner decisions. They do not block starting phase 1.

| Question | Why it matters | Needed by | How to resolve it if still open |
| --- | --- | --- | --- |
| Which prerendering method works with this router? | Direct links, HTML and hydration depend on it. | Resolved in 1 | Keep Data Mode. Use the [Vite trial](../project-structure.md#prerendering-trial) with React Router static APIs and React 19 prerendering as the basis for phase 8. |
| Which claims and assets can be public? Can `hey-gpt` be shown? | Work, answers and tools must agree. The voice assistant is private. | 2 for shared facts, 5 for full cases | Dmitry verifies the sources, role, episode count, permissions and images. Omit unconfirmed details and private projects. |
| What retention, logging and disclosure apply to the live provider? | Visitors need to understand which data leaves the device. | Before visitor data in 6 | Check provider settings and actual logs against the session rules. Keep live requests disabled until verified. |
| Which provider, model and budget? | Affects accuracy, wait time and cost. | Before any paid run, then 6 | Use local fixtures until Dmitry approves experiment costs. Confirm the phase 6 evaluation criteria, compare candidates, then approve the production provider and monthly cap. |
| Which domain is canonical? | Redirects, metadata and shared links must agree. | 8 | Prefer `portfolio.buhogeji.me` for continuity. Confirm domain ownership and whether `buhogeji.me` is reserved for the portfolio. Leave unrelated root content alone. Get Dmitry’s choice before publication. |
