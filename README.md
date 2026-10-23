# Portfolio

Personal portfolio site for Dmitry Demidovich.

[Visit the live portfolio](https://buhogeji.me)

## What This App Includes

The whole site is one interactive retro radio:

- **AIR · CLIENT WORK** — Hotelplan, Migros-Ferien and Travelhouse, each printed as a boarding pass
- **FM · PET PROJECTS** — prompt-helper, sybarite-feed, ai-config and this site, each shown as a record sleeve
- **ABOUT**, **CONTACT** (a request-line form through EmailJS) and **GUIDE** keys on the top of the cabinet
- a retro TV with longer stories, the career timeline and the toolbox, for visitors who want to read more
- opt-in synthesized sound (lo-fi on FM, a calm pad on AIR)
- a pocket-radio layout on phones and a tabletop radio on desktop
- links to GitHub, LinkedIn, Upwork and the CV

## Start

### Prerequisites

- Node.js 20+
- Yarn 4

### Install dependencies

```bash
yarn install
```

### Run locally

```bash
yarn dev
```

The app runs on `http://localhost:5173`.

### Build for production

```bash
yarn build
```

### Verify changes

```bash
yarn lint
yarn typecheck
yarn test
yarn build
```

### Preview the build

```bash
yarn preview
```

## Contact Form Setup

Copy `.env.example` to `.env` and provide the EmailJS values:

```bash
VITE_EMAILJS_SERVICE_ID=
VITE_EMAILJS_TEMPLATE_ID=
VITE_EMAILJS_PUBLIC_KEY=
VITE_EMAILJS_TO_EMAIL=
```

Without these values, the radio still works but sending a request fails with an error message.

## Working On The App

The main technical docs live under `docs/`. Start with `AGENTS.md` if you need the project map.

The testing boundary is intentionally small for this personal project: component tests, visual tests, and browser automation are out of scope. See `docs/testing-and-quality.md` for the durable decision and verification expectations.
