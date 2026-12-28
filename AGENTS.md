# AGENTS.md

The guide for every AI coding agent, and a quick start for people, in the WebTrak website. Claude Code reads it through `CLAUDE.md`, Cursor through `.cursor/rules/`, and Codex, Copilot and others read it directly. Change the rules **here**; the other files only add what is special to their tool.

WebTrak is an HR and time tracker. This is its website: Next.js 16 (App Router, Turbopack in development), React 19, TypeScript strict, Tailwind v4, shadcn on `@base-ui/react` (not Radix), TanStack Query 5. Its server passes `/api/v1/*` on to the FastAPI backend in the sibling repository `../webtrak1.0`.

> **This repository is public.** No internal addresses, real names, customer data, screenshots of real records or secrets, in code, tests, comments or commit messages.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Commands (pnpm only)
- `pnpm dev` — dev server on :3000
- `pnpm build` — production build (only step that currently type-checks)
- `pnpm lint` — ESLint flat config (0 errors; ~80 `react-hooks/set-state-in-effect` warnings are known and tolerated, see `eslint.config.mjs`)
- Typecheck: `pnpm exec tsc --noEmit`
- `pnpm check` — types, lint and tests, as before a push. Git runs `ci/before-push.mjs` on every push by itself, in every IDE; `pnpm install` switches it on. Never push with `--no-verify`
- `pnpm test:unit` — Node's own test runner on `scripts/tests/*.test.mjs`; for rules in `src/utils` and `src/constants`. There is no component test framework: check screens by running the app

## Architecture
- **Routing:** `src/app/(protected)/layout.tsx` wraps `dashboard/*` and `guide` (provides `QueryClientProvider`). Public: `login`, `exit-survey/[token]`, `integrations-api`.
- **Page pattern:** route `page.tsx` files are thin and render a lazy client registered in `src/components/dashboard/lazyPages.tsx` (next/dynamic) → `src/components/dashboard/{module}/{Module}PageClient.tsx`.
- **Layers** (see `src/ARCHITECTURE.md`): `src/api/` (`httpClient.ts`, `endpoints.ts` endpoint registry, `error.ts` `ApiError`) → `src/services/` (API calls only; `hrms.service.ts` is the big one) → `src/hooks/{feature}/` (TanStack Query hooks) → `src/components/{feature}/`. Shared app UI in `components/dashboard/ui` (DataTable, PageHero, WtLoader, forms); shadcn primitives in `components/ui`. Also `src/utils/`, `src/constants/` (routes, `dashboardNavigation`, `uiCopy`, `sessionPolicy`), `src/types/`, `src/lib/` (auth, `serverApi`, toast, `cn`, S3), `src/context/` (Auth, UserPreferences).
- **Aliases:** `@/*` → `./src/*`; `@/config/*` → root `./config/*`.
- **API / BFF:** the browser calls same-origin `/api/v1/*`; `src/app/api/v1/[...path]/route.ts` proxies to server-side `API_BASE_URL` via `src/lib/serverApi.ts`. In prod the client base URL is always `""`; in dev `NEXT_PUBLIC_API_BASE_URL` may point at FastAPI (`http://localhost:8080`). `apiClient` (fetch, `credentials: "include"`) does a single-flight silent refresh on 401 and retries (`src/lib/auth.ts`); 30s default timeout (`timeoutMs: 0` for uploads). Responses are `{ message, data }`.
- BFF-owned routes: `api/v1/google-signin`, `auth/google/callback`, `auth/refresh`, `auth/logout`, `auth/activity`, `holiday-calendar-storage/[year]` (Linode S3), `api/files/[...path]`.
- **Auth:** Google OAuth; tokens are HttpOnly cookies. `middleware.ts` is a UX guard only (redirects to `/login` without session cookies, preserves deep links via `?redirect=` + `postLoginRedirect` cookie). Backend enforces roles (401 → refresh, 403 → wrong role); sidebar is role-filtered in `constants/dashboardNavigation.ts`. Never trust the unsigned `roles` cookie.

## Coding rules (from `rules.md`, marked strict)
- Split large components into small ones; put logic in hooks. Components are presentational, ≤200 lines, no API calls / business logic / data transformation, no inline JS in JSX.
- Never use `any`; type all API requests/responses in `src/types`.
- No hardcoded strings in components — labels, URLs, query keys, enums go in `src/constants`. Query keys must come from constants.
- TanStack Query for server state: queries for GET, mutations for writes. Don't store API data in `useState`; no fetching in `useEffect`; justify any `useState`/`useEffect` with a comment.
- Services contain only API calls; no `console.log`.
- Always show loading and error states; never show raw errors to users. Prefer switch/maps over long if/else chains.
- Refactors must not change behavior.
- `rules.md` was written for a Vite/Zustand/Axios/react-router stack — those parts don't apply. Real equivalents: TanStack Query + Context, fetch `HttpClient`, App Router, `WtLoader`/`SectionLoading`, `ConfirmDialog`, `global-error.tsx`. Styling is Tailwind + `cn()` (separate `.css` files are rare).
- Existing code is mixed (PascalCase feature files, inline query keys). The `referral/` module is the reference for the rules-compliant structure (kebab-case folders, `hooks/use-*.ts`, `*.constants.ts`).

## Gotchas
- Dates: API uses `dd/mm/yyyy` and `dd/mm/yyyy HH:MM:SS` both ways — always convert with `src/utils/apiDate.ts` (`toApiDate`, `fromApiDate`, `apiDateToInputValue`, `inputValueToApiDate`). Business timezone is Asia/Kolkata. See `DATE_API_CONTRACT.md`.
- Don't add `/api/v1` rewrites in `next.config.ts` (build-time destinations bake localhost into the Docker image); the runtime proxy route handles it. Config uses `output: "standalone"` and 50mb body limits for uploads.
- `api_contract.md` is the endpoint-by-endpoint backend contract.
- `docs/ARCHITECTURE.md` is mirrored in `../webtrak1.0/docs/` — update both.
- Some files are huge (`UploadsPageClient.tsx` ~2.8k lines, `hrms.service.ts` ~2.5k); refactor by extraction following `src/ARCHITECTURE.md`'s incremental cleanup guide.
- **"What's new" dialog:** to announce a deployment, add an entry at the TOP of `src/constants/releaseNotes.ts` (new `id` = `YYYY-MM-DD-NN`, plain-language highlights) — each user then sees it once, and never again. No entry, no dialog. `?whatsNew=preview` shows the latest one without marking it seen. Tests: `pnpm test:unit` (rules + a guard on the notes file) and `pnpm test:e2e:whats-new` (real Chrome, real app, mock API; screenshots in `scripts/e2e/out/`).
- `scripts/*.mjs` and `replace_skills_form.py` are one-off codemods, not part of any workflow. `migration/` holds CSV data-migration templates.

## Security and privacy, always
- The backend decides who may do what. Hiding a button is a courtesy, never a permission check, and the `roles` cookie proves nothing.
- Never put HTML from a person or the API into the page (`dangerouslySetInnerHTML`). Markdown goes through the allow-list in `src/utils`.
- Links from data: only `https:` and paths on this site. External ones get `rel="noopener noreferrer"`.
- Tokens stay in HttpOnly cookies. Never in `localStorage`, a URL or a log.
- No secret in a `NEXT_PUBLIC_` variable: everyone can read those.

## Screens people like to use
- Loading, empty and error states, each with a next step. Never a raw error.
- Light and dark, phone and desktop, keyboard and screen reader. Respect `prefers-reduced-motion`.
- A person's name always has a face on its left: `PersonFace` or `WithFace` from `src/components/dashboard/ui/person`.
- Use the parts in `src/components/dashboard/ui` and `src/components/ui` before you write a new one.
- Plain, short words. A button says what it does.

## If you change this, also do that
| Change | Then |
| --- | --- |
| Something people see | An entry at the top of `src/constants/releaseNotes.ts` |
| What the API sends or takes | `src/types`, `src/services` and the backend, in both repositories |
| A page | Register it in `src/components/dashboard/lazyPages.tsx`, and add it to the navigation for the right roles |
| A rule in `src/utils` | A test in `scripts/tests/` |
| `docs/ARCHITECTURE.md` | The same file in `../webtrak1.0/docs/` |
| `public/documentation/` | Never by hand: it is built from the backend's `docs/` |
| Where the page loads scripts, styles or data from | `config/securityHeaders.ts`, or the browser blocks it |
| The version | `package.json` and `CHANGELOG.md`, the same number as the backend. `python3 ci/version.py` checks it |

## Git and releases
- Branch from `develop`, with the Jira card in the name and at the start of the pull request's title. The card is on *In Progress*. Squash merges only.
- Changes go `develop` → `uat` → `prod` → `main`, moved by the workflow CDD (`.github/workflows/cdd.yaml`). No force pushes.
- `develop`, `uat`, `prod` and `main` hold the same files after a release. Pulse has one switch for all of them: `src/constants/pulseFeature.ts`.
- Never commit `.env` files or `.github/modernize`.

## Done means
1. `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm test:unit` and `pnpm build` pass.
2. You looked at the screen, in light and dark and on a phone's width.
3. The docs and the release note say what it does now.
4. You say plainly what you did not check.
