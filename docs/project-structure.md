# Project Structure

## App Runtime

`src/index.tsx` starts the browser router and imports `src/styles/tailwind.css`. Browser-only setup belongs in the client entry or React effects. The route tree must also load in Node.

`src/routes.tsx` exports the root route in React Router Data Mode. It loads Home and the workspace together and lazy-loads the standalone pages with a `Suspense` boundary and a `Loader` status. `src/app.tsx` provides the skip link, in-flow header, main outlet, footer and scroll restoration.

## Routes

- `/`, `/explore/built`, `/explore/agents`, `/explore/experience` and `/ask` -> `src/pages/index.tsx`
- `/explore/problems` redirects to `/explore/built`
- `/about` -> `src/pages/about.tsx`
- `/skills` -> `src/pages/skills.tsx`
- `/projects` -> `src/pages/projects.tsx`
- `/contact` -> `src/pages/contact.tsx`
- `*` -> `src/pages/404.tsx`

Unexpected route failures render `src/pages/route-error.tsx` through the root router error boundary.

Work leads to `/projects` during migration. About links to Skills. About links to the current contact form. The footer provides a direct email link.

## Home and prepared answers

The regular app and trial share `SignalHome`, the editable wave and the question field. `src/components/agent/` renders prepared answers and follow-ups. Below 64rem the workspace becomes a modal dialog with independent scroll restoration. The regular build shows the unavailable service hint and resolves questions locally. No model is connected.

`src/agent/workspace.ts` defines a visit and maps it to a public topic or a transient question. `src/pages/index.tsx` holds visits in tab memory. Each question pushes an opaque key into React Router history. Controls, wording and drafts stay in memory. Back and Forward restore existing entries. Reload resets a prepared topic to its default and sends an empty `/ask` to Home.

## Prerendering Trial

Run `yarn preview:trial` for the local, non-indexable preview. The sample case at `/work/hotelplan` and simulated run controls at `/preview/answers` exist only in the trial. The regular `yarn build` and `yarn preview` still use the client-rendered app.

Use `/` for the preview hint, `/?service=unavailable` for an outage and `/?service=limited` for a usage limit. The setting applies after hydration. The URL carries no question or answer.

The current app uses `createBrowserRouter` and plain Vite. The route-module build plugin would require adopting Framework Mode. Keep Data Mode and use the router's static APIs with a small Vite script.

1. `scripts/preview-trial.mjs` builds separate browser and server entries under `.tmp/trial/` without loading local environment files. The Vite manifest supplies the hashed script and stylesheet URLs.
2. `src/trial/routes.tsx` extends the shared route tree and adds page titles, descriptions and canonical links. The existing domain is provisional until the release decision.
3. `src/trial/render.tsx` resolves each path with `createStaticHandler` and `createStaticRouter`. React 19’s `prerenderToNodeStream` waits for lazy pages before writing HTML. The current routes need no loader data. `src/trial/client.tsx` hydrates the same tree with `hydrateRoot`.
4. The preview serves generated HTML for known paths, redirects `/explore/problems` to `/explore/built` with HTTP 308, returns a fresh `/ask` to Home with HTTP 302 and serves the recovery page with HTTP 404 for unknown routes. Production hosting rules still need verification before release.

## Directory Map

### `src/pages`

Thin route entry files. Keep them light and delegate real page content to `src/components/pages`.

### `src/components/base`

Reusable UI primitives and layout blocks, including navigation, footer, container, image handling, and loaders.

Page introductions, section headings, surfaces, action links and tags share the SIGNAL palette. `Container` aligns content with the header and footer at a maximum width of 96rem and respects device safe areas.

### `src/components/pages`

Page-focused sections and content constants:

- `about/`
- `contact/`
- `home/`
- `projects/`
- `skills/`

This is the right place for route-specific sections, interaction logic, and content arrays that are not broadly reusable.

### `src/content`

- `records.ts` holds the reviewed project, example, workflow and experience entries. Object keys are stable public IDs. Each entry requires a source and separate text and code credits.
- `sources.ts` keeps public labels separate from approved destinations. A label can remain public after a URL is removed. `profile.ts` supplies the shared role and contact details.
- `public.ts` projects an explicit list of fields into a frozen, versioned export for future tools. Keep notes, URLs and drafts out. Change the content version when evidence changes or is withdrawn. A URL correction for the same evidence only changes the link map.
- `prepared.ts` defines question text, exact aliases, control types and initial selections. The experience answer currently opens on the latest CV-backed job.

### `src/agent`

`question.ts` resolves submitted questions locally, including contextual follow-ups. An unmatched question can return a live request intent or retain the draft during limits and outages. The intent carries an abort signal. No provider is connected.

`events.ts` validates H1 payloads with Zod. `run.ts` consumes one ordered run, separates local Stop from observed cancellation and resolves sources on display. Back uses the stored result with current records. Event protocol and content versions are checked independently.

`field.ts` separates editing activity from observed execution. `blocks.ts` resolves only recognized public references. Test examples in `__fixtures__/` have a distinct origin and stay outside the normal app.

### `src/visual-engine`

- `field/surface-data.ts` holds the fitted mesh. `field/signal-field.ts` draws and edits it. `field/wave.ts` handles density, typing position and validation of the local `signal-wave` setting. A column count of zero selects responsive density.
- `field/glyph.ts` defines the shared header and composer mark. `field/morph.ts` draws transitions between the wave, glyph and answer. `transition.ts` passes dot positions between surfaces during a route change. Its cleanup function cancels a transition without calling its completion handler.
- `display/` contains the 52 × 52 illustration renderer and figures selected by `src/agent/blocks/prepared.ts`. Create a renderer only after mount. Call `dispose()` on unmount. Visibility and resize observers in `canvas.ts` let each surface resume after its container becomes visible.

### `src/lib`

Small generic helpers such as `cn`.

### `public`

Static assets served directly by Vite:

- `images/projects/` for optimized WebP portfolio screenshots
- `images/photos/` for the active WebP profile art and About portrait
- `images/social/` for the 1200×630 social-preview image
- `fonts/` for Inter, Inter Tight, IBM Plex Mono and their licences
- `icons/svg/` for skill icons
- `favicon.svg` for the browser icon
- `files/` for downloadable CV

## Content Placement

- Legacy project case-study data: `src/components/pages/projects/project.const.ts`
- Capability and technology data: `src/components/pages/skills/skills.const.ts`
- Shared role and social/contact details: `src/content/profile.ts`
- About experience highlights and strengths: `src/components/pages/about/about-me.const.ts`

## Runtime Notes

- Dev server port is fixed to `5173` in `vite.config.ts`
- Build output uses a manual `react-vendor` chunk
- `vite-plugin-mkcert` is enabled for local certificate support
- The contact form relies on EmailJS values from `.env`
- `index.html` owns the site title, description, canonical URL, social metadata, theme colors, and favicon reference
- The current app uses `https://buhogeji.me` as its canonical URL. Deployment is managed outside this repository.
