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
  - App shell, URLs, folders, content placement, layout, and runtime notes
- `docs/code-style.md`
  - Component, styling, and documentation conventions
- `docs/testing-and-quality.md`
  - Current quality gates, missing automation, and manual verification expectations
- `docs/radio-design-decisions.md`
  - Design decisions for the retro radio redesign: concept, layout, sound, mobile, accessibility
- `docs/plans/radio-redesign.md`
  - Phased implementation plan for the radio redesign

## Source of Truth

- App shell: `src/app.tsx`
- Station content and radio state: `src/radio/`
- Radio cabinet components: `src/components/radio/`
- Printed outputs (sleeve, boarding pass, panels): `src/components/paper/`
- Retro TV and its channel content: `src/components/tv/`, `src/tv/`
- Synthesized sound: `src/audio/`
- Global tokens and reset: `src/styles/global.css`
- Static assets: `public/`

## Repository Constraints

- Package manager: `yarn@4.12.0`
- Main scripts: `yarn dev`, `yarn build`, `yarn preview`, `yarn lint`, `yarn typecheck`, `yarn test`
- Contact form configuration lives in `.env.example`
- There is currently no database or API layer beyond EmailJS
- Testing intentionally excludes component, visual, and browser-automation suites; add focused unit tests only when non-trivial business logic warrants them

## Documentation Rules

- Keep `AGENTS.md` short and navigational.
- Put technical details in `docs/`, not in `README.md`.
- Keep `README.md` useful for humans who want to run or understand the app quickly.
- When structure changes, update the relevant file in `docs/` and keep the links here current.

## Current Product State

- One page: a retro radio with FM · PET PROJECTS and AIR · CLIENT WORK bands; the ABOUT panel is open on the first visit, see `docs/radio-design-decisions.md`
- No router; the station lives in `?station=`, and old paths (`/about`, `/contact`, `/projects`, `/skills`) open the matching panel or TV channel
- Render failures show the "No signal" screen from `src/components/page/error-boundary.tsx`
- The radio depends on static assets in `public/` for project screenshots, the profile photo and the CV
