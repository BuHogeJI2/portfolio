# Portfolio

Personal portfolio site for Dmitry Demidovich.

[Visit the live portfolio](https://buhogeji.me)

## What This App Includes

- Home with three interactive answers, Work with case studies and About
- downloadable CV
- light SIGNAL layout with locally hosted fonts
- project evidence and social links
- direct email and a copy action on About and each case study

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

For the separate static rendering trial, run `yarn preview:trial`. See [Project Structure](docs/project-structure.md#prerendering-trial) for the sample URLs.

No credentials are required. The portfolio resolves prepared questions locally. The static preview also includes simulated answer states at `/preview/answers`.

## Working On The App

The main technical docs live under `docs/`. Start with `AGENTS.md` if you need the project map.

The testing boundary is intentionally small for this personal project: component tests, visual tests, and browser automation are out of scope. See `docs/testing-and-quality.md` for the durable decision and verification expectations.
