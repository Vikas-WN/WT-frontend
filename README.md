# WebTrak website

[![CI](https://github.com/gowebknot/WT-frontend/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/gowebknot/WT-frontend/actions/workflows/ci.yml)

WebTrak is Webknot's HR and time tracker: leave, work from home, time logs, allocations, expenses, learning, Pulse reviews and celebrations. This is the website. The API is in the repository `webtrak1.0`.

**Built with** Next.js 16, React 19, TypeScript, Tailwind 4 and TanStack Query 5.

> **This repository is public.** No real names, customer data, server addresses, secrets or screenshots of real records.

## Start it

You need Node 22, pnpm 9 and the backend running on port 8080.

```bash
pnpm install
```

```bash
cp .env.example .env.local
```

```bash
pnpm dev
```

Open <http://localhost:3000>. Without a backend, `node scripts/e2e/start-design-preview.mjs` shows the screens with invented people.

## Check it

```bash
pnpm exec tsc --noEmit && pnpm lint && pnpm test:unit
```

## Find your way

| Folder | What is there |
| --- | --- |
| `src/app/` | Routes, and the server that passes `/api/v1/*` on to the backend |
| `src/components/` | What people see, one folder for each feature |
| `src/hooks/`, `src/services/` | Loading data, and the calls to the API |
| `src/utils/`, `src/constants/`, `src/types/` | Rules, texts and types |
| `scripts/tests/`, `scripts/e2e/` | Tests |
| `ci/`, `.github/` | The checks of every push and pull request |
| `public/documentation/` | The documentation site. Built from the backend's `docs/`, never edited here |

## Read on

| | |
| --- | --- |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How a change gets in, and how a release is made |
| [CHANGELOG.md](CHANGELOG.md) | What changed in each version |
| [SECURITY.md](SECURITY.md) | How to report a security problem |
| [AGENTS.md](AGENTS.md) | The rules for the code, for people and AI tools |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How the website and the backend work together |
| [docs/design/](docs/design/README.md) | The design system and its decisions |

## License

Property of Webknot Technologies Pvt Ltd, all rights reserved. See [LICENSE](LICENSE).
