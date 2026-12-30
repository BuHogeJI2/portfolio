# AGENTS.md

## Project Summary

This repository is a single React/Vite portfolio app. Use this file as the entrypoint for technical and structural documentation.

## Read Order

1. `AGENTS.md`
2. `README.md`
3. `docs/project-structure.md`
4. `docs/code-style.md`
5. `docs/testing-and-quality.md`

## Documentation Map

- `README.md`
  - Human-facing overview, setup, and local run commands
- `docs/project-structure.md`
  - App shell, routes, folders, content placement, and runtime notes
- `docs/code-style.md`
  - Component, styling, and documentation conventions
- `docs/testing-and-quality.md`
  - Current quality gates, missing automation, and manual verification expectations

## Source of Truth

- Routing: `src/routes.tsx`
- App shell: `src/app.tsx`
- Route entry files: `src/pages/`
- Shared UI primitives: `src/components/base/`
- Page-specific sections and content data: `src/components/pages/`
- Reviewed content and sources: `src/content/`
- Question handling and event checks: `src/agent/`
- SIGNAL wave and dot illustrations: `src/visual-engine/`
- SIGNAL styles: `src/styles/tailwind.css` and `tailwind.config.js`
- Static assets: `public/`

## Repository Constraints

- Package manager: `yarn@4.12.0`
- Main scripts: `yarn dev`, `yarn build`, `yarn preview`, `yarn lint`, `yarn typecheck`, `yarn test`
- Contact uses the address in `src/content/profile.ts` and requires no credentials
- Prepared answers run locally without a backend
- Testing intentionally excludes component, visual, and browser-automation suites; add focused unit tests only when non-trivial business logic warrants them

## Documentation Rules

- Keep `AGENTS.md` short and navigational.
- Put technical details in `docs/`, not in `README.md`.
- Keep `README.md` useful for humans who want to run or understand the app quickly.
- When structure changes, update the relevant file in `docs/` and keep the links here current.

## Current Product State

- Active routes: home, three prepared answers under `/explore`, transient `/ask`, Work, three case studies, About with contact, and 404
- Route-level failures use a dedicated recovery page consistent with the shared design system
- The portfolio depends on static assets in `public/` for fonts, favicon, social preview and CV download
