# Project Structure

## App Runtime

`src/index.tsx` starts the browser router and imports `src/styles/tailwind.css`. Browser-only setup belongs in the client entry or React effects. The route tree must also load in Node.

`src/routes.tsx` exports the root route in React Router Data Mode. It lazy-loads page components with a `Suspense` boundary and a `Loader` status. `src/app.tsx` provides the skip link, in-flow header, main outlet, footer and scroll restoration.

## Routes

- `/` -> `src/pages/index.tsx`
- `/about` -> `src/pages/about.tsx`
- `/skills` -> `src/pages/skills.tsx`
- `/projects` -> `src/pages/projects.tsx`
- `/contact` -> `src/pages/contact.tsx`
- `*` -> `src/pages/404.tsx`

Unexpected route failures render `src/pages/route-error.tsx` through the root router error boundary.

Work leads to `/projects` during migration. About links to Skills. Home and About link to the current contact form. The footer provides a direct email link.

## Prerendering Trial

Run `yarn preview:trial` to build and serve a local, non-indexable preview. Start with `/`, `/work/hotelplan` and `/explore/built`. The two sample pages use the existing featured project and link to each other. They exist only in the trial. The regular `yarn build` and `yarn preview` still use the client-rendered app.

The current app uses `createBrowserRouter` and plain Vite. The route-module build plugin would require adopting Framework Mode. Keep Data Mode and use the router's static APIs with a small Vite script.

1. `scripts/preview-trial.mjs` builds separate browser and server entries under `.tmp/trial/` without loading local environment files. The Vite manifest supplies the hashed script and stylesheet URLs.
2. `src/trial/routes.tsx` extends the shared route tree and adds page titles, descriptions and canonical links. The existing domain is provisional until the release decision.
3. `src/trial/render.tsx` resolves each path with `createStaticHandler` and `createStaticRouter`. React 19’s `prerenderToNodeStream` waits for lazy pages before writing HTML. The current routes need no loader data. `src/trial/client.tsx` hydrates the same tree with `hydrateRoot`.
4. The preview serves generated HTML for known paths, redirects `/explore/problems` to `/explore/built` with HTTP 308 and serves the recovery page with HTTP 404 for unknown routes. Production hosting rules still need verification before release.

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

- Project case-study data: `src/components/pages/projects/project.const.ts`
- Capability and technology data: `src/components/pages/skills/skills.const.ts`
- Social/contact blocks: `src/components/pages/home/social-links/social-links.const.ts`
- About experience highlights and strengths: `src/components/pages/about/about-me.const.ts`

## Runtime Notes

- Dev server port is fixed to `5173` in `vite.config.ts`
- Build output uses a manual `react-vendor` chunk
- `vite-plugin-mkcert` is enabled for local certificate support
- The contact form relies on EmailJS values from `.env`
- `index.html` owns the site title, description, canonical URL, social metadata, theme colors, and favicon reference
- The current app uses `https://buhogeji.me` as its canonical URL. Deployment is managed outside this repository.
