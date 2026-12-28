<div align="center">

<img src="public/webtrak-logo.png" alt="WebTrak" width="72">

# WebTrak website

**The web app of Webknot's HR and time tracking platform**

[![CI](https://github.com/gowebknot/WT-frontend/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/gowebknot/WT-frontend/actions/workflows/ci.yml)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-0E7490?logo=tailwindcss&logoColor=white)
![License: proprietary](https://img.shields.io/badge/License-Proprietary-555555)

[Quick start](#quick-start) · [Architecture](#architecture) · [Configuration](#configuration) · [Production](#production) · [Security](#security) · [Documentation](#documentation)

</div>

---

> [!IMPORTANT]
> **This repository is public.** Never add real names, customer data, server addresses, secrets or screenshots of real records.

WebTrak covers working life at Webknot from onboarding to offboarding. This repository holds what people see and use. The API is in `webtrak1.0`, a private repository for members of the organization.

| Area | What people do here |
| --- | --- |
| **Time off** | Ask for leave, work from home and comp off, approve requests, see balances and holidays |
| **Work** | Fill in time logs, manage projects, clients and allocations |
| **People** | Find colleagues, onboard and offboard, keep skills and documents up to date |
| **Growth** | Pulse reviews, KPIs, training and assessments |
| **Money** | Expense claims and reports |
| **Every day** | A personal Home, announcements, celebrations, policies and referrals |

It works in light and dark, on phone and desktop, and shows each person what their role needs.

## Architecture

The browser only talks to this website. Its server passes API calls on, so sign-in tokens stay in cookies that scripts can't read.

```mermaid
flowchart LR
    B[Browser] -->|HTTPS| N[Website<br/>Next.js server]
    N -->|/api/v1| A[WebTrak API<br/>FastAPI]
    B -->|Sign in| G[Google]
    G --> N
    N --> S[(Object storage)]
    A --> D[(PostgreSQL)]
```

Code in the browser goes one way, from the screen to the API:

| Layer | Folder | Job |
| --- | --- | --- |
| Route | `src/app/` | Thin pages, and the server routes for sign-in and API calls |
| Component | `src/components/` | What people see, one folder for each feature |
| Hook | `src/hooks/` | Loads, caches and saves data with TanStack Query |
| Service | `src/services/`, `src/api/` | Typed calls to the API, and its errors |

More in [Architecture](docs/ARCHITECTURE.md).

## Quick start

**You need** Node 22, pnpm 9 and the [GitHub CLI](https://cli.github.com), signed in with `gh auth login`. For real data, the backend also has to run on port 8080.

**1. Install the packages**

```bash
pnpm install
```

**2. Create your settings**, then set `APP_URL` to `http://localhost:3000` and fill in `GOOGLE_CLIENT_ID` in `.env.local`

```bash
cp .env.example .env.local
```

**3. Start it**

```bash
pnpm dev
```

Open <http://localhost:3000>.

**No backend?** This shows the screens with invented people. Open the address it prints:

```bash
node scripts/e2e/start-design-preview.mjs
```

## Configuration

| Variable | Purpose |
| --- | --- |
| `API_BASE_URL` | Where the website's server finds the API. Needed in every environment |
| `APP_URL` | The website's own address, for the way back from Google |
| `GOOGLE_CLIENT_ID` | Sign-in with Google |
| `LINODE_OBJECT_STORAGE_*` | Storage for holiday calendar files |
| `NEXT_PUBLIC_API_BASE_URL` | Only for local work without the website's server in between. Leave it empty in production |
| `NEXT_PUBLIC_APP_ENV` | `production` hides the search in the header. Set it when building for production, leave it empty elsewhere |

> [!WARNING]
> Everyone can read a variable that starts with `NEXT_PUBLIC_`. Never put a secret in one.

[.env.example](.env.example) lists them all.

## Tests and quality

| Task | Command |
| --- | --- |
| Types | `pnpm exec tsc --noEmit` |
| Lint | `pnpm lint` |
| Unit tests | `pnpm test:unit` |
| Browser test | `pnpm test:e2e:whats-new` |
| Production build | `pnpm build` |
| Everything a push checks | `pnpm check` |

Types, lint and unit tests also run before every push. GitHub then adds a browser test, security scans and a container build.

## Production

**Container.** The image holds only what the website needs, runs without administrator rights and serves port 3000.

```bash
docker build --build-arg NEXT_PUBLIC_APP_RELEASE=$(git rev-parse --short HEAD) -t webtrak-website .
```

**Before you deploy**

- [ ] "All checks passed" is green on the exact commit
- [ ] The backend this version needs is already running
- [ ] `API_BASE_URL` and `APP_URL` are right for this environment
- [ ] `NEXT_PUBLIC_API_BASE_URL` was empty during the build
- [ ] Secrets come from the secret manager, and HTTPS is on
- [ ] What people will notice is in `src/constants/releaseNotes.ts`

`API_BASE_URL` is read while the website runs, so it can change without a new build. Variables that start with `NEXT_PUBLIC_` are fixed when the image is built.

**Health**

| Address | Answers |
| --- | --- |
| `/api/health` | Is the website up? |
| `/api/health?deep=1` | Can it also reach the API? |

**Releases** move one tested commit forward, never a new one:

```mermaid
flowchart LR
    F[Feature branch] --> D[develop] --> U[uat] --> P[prod] --> M[main]
```

## Security

- The backend decides who may do what. Hiding a button is a courtesy, not protection.
- Sign-in tokens stay in HttpOnly cookies, never in `localStorage`, an address or a log.
- Every push is scanned for secrets and vulnerable packages, and CodeQL reads the code.

**Found a problem?** Never describe it in an issue. Follow [SECURITY.md](SECURITY.md) to report it privately.

## Project structure

```text
src/app/                 Pages and server routes
src/components/          Screens and shared parts
src/hooks/               Loading and saving data
src/services/  src/api/  Calls to the API
src/utils/               Rules, with tests in scripts/tests/
src/constants/           Texts, routes and settings
src/types/               The shape of the data
scripts/e2e/             Browser test and design preview
ci/  .github/            Checks, reviews and releases
public/documentation/    The documentation site, built from the backend's docs. Never edit it here
```

## Documentation

| Read | For |
| --- | --- |
| [Architecture](docs/ARCHITECTURE.md) | How the website and the backend work together |
| [Design system](docs/design/DESIGN_SYSTEM.md) | Colors, type, spacing and shared parts |
| [Design decisions](docs/design/DECISIONS.md) | Why it looks and works this way |
| [Code structure](src/ARCHITECTURE.md) | Where new code belongs |
| [Date rules](DATE_API_CONTRACT.md) | How dates travel between website and API |
| [Changelog](CHANGELOG.md) | What changed in each version |

The full documentation is on the website under `/documentation`, after sign-in.

## Contributing

Work starts with a Jira card and a branch from `develop`. [CONTRIBUTING.md](CONTRIBUTING.md) explains the rest, and [AGENTS.md](AGENTS.md) has the coding rules for people and AI tools. Only members of the [Webknot organization](https://github.com/gowebknot) can contribute.

## License

Copyright © 2026 Webknot Technologies Pvt Ltd. All rights reserved. Being able to read this repository gives no licence to use it: see [LICENSE](LICENSE).
