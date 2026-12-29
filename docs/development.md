# Development

Node 22 or newer. pnpm is pinned in `package.json` and provided by corepack, so `corepack pnpm` works without installing pnpm.

```sh
corepack enable
pnpm install
pnpm generate:immich     # Immich client types from specs/immich-openapi.json (gitignored output)
pnpm dev                 # Fastify on :3080 and Vite dev server in parallel
pnpm check               # lint, typecheck, test, build: the same steps CI runs
```

Root scripts call `corepack pnpm` internally, so they also work where `pnpm` itself is not on PATH.

The server reads `apps/server/.env` in development; it needs at least `SECRET_KEY` and `ADMIN_PASSWORD` ([configuration.md](configuration.md)). API routes and server internals are in [apps/server/README.md](../apps/server/README.md).

## Repository layout

| Folder | Contents |
|---|---|
| `apps/server` | Fastify, drizzle/SQLite, render queue, Immich and Lulu clients, Playwright renderer |
| `apps/web` | React + Vite: admin UI, editor and share viewer |
| `packages/shared` | zod schemas and API DTOs |
| `packages/layout` | Templates, pagination, crop math |
| `packages/pages` | React page components shared by the editor and the PDF renderer, and the bundled fonts |
| `packages/scoring` | Photo scoring and de-duplication |
| `docker/` | Dockerfile, compose file, `.env` example |
| `docs/` | Guides and specifications |
| `specs/` | Vendored Immich and Lulu OpenAPI specs |

## Rendering

Rendering needs Playwright's Chromium headless shell. The Docker image includes it; for local development run this once:

```sh
corepack pnpm --filter @bookbinder/server exec playwright install chromium-headless-shell
```

## Languages

- **Printed books** use `packages/shared/src/locale.ts`; every book carries its own `locale`.
- **The interface** is written in English. The web app has its own JSX runtime (`apps/web/src/i18n/jsx`, set in `vite.config.ts`) that looks every text and every `title`, `placeholder`, `aria-label` and `alt` up in `apps/web/src/i18n/de.txt` while rendering. Server messages go through the same file, so the server stays English.
- A line is `English ⇒ German`; `{0}` is any text or element, `{0#}` a number, `{0|Foto|Fotos}` a plural. A text without a line shows in English. After changing an English text, change its line too.
- `packages/pages` names React's own runtime, so book pages never pass through the dictionary.

## Working without Immich, Lulu or Claude

A small stand-in with generated photos serves everything the app calls:

```sh
corepack pnpm --filter @bookbinder/server exec tsx src/test/fake-immich.ts --port 2283 --photos 80 --home 40
```

Then point Settings at `http://127.0.0.1:2283` with any API key of ten or more characters. The stand-in holds a May 2026 trip through four Portuguese towns (in albums, most photos geotagged) plus `--home` photos at home and a weekend away, so trip detection, chapters and people all have something to find.

The same goes for Lulu (`src/test/fake-lulu.ts`, then `LULU_BASE_URL`) and Claude (`src/test/fake-claude.ts`, then `AI_BASE_URL`).

## Docker image

Build it from the repository root (needs BuildKit, so Docker with buildx):

```sh
docker build -f docker/Dockerfile -t immich-bookbinder .
```

The smoke test takes a running image from login to print PDFs against the fake Immich. CI runs it on every push (amd64 only):

```sh
docker run -d --name bookbinder-smoke --init --ipc host --network host \
  -e SECRET_KEY="$(openssl rand -hex 32)" -e ADMIN_PASSWORD=smoke-test immich-bookbinder
corepack pnpm --filter @bookbinder/server exec tsx src/test/smoke-image.ts --url http://127.0.0.1:3080 --password smoke-test
docker rm -f bookbinder-smoke
```

A push to `main` publishes `ghcr.io/<owner>/immich-bookbinder:latest` for amd64 and arm64; a `v*` tag publishes version tags.

## Why not build on immich-book

[ch1bo/immich-book](https://github.com/ch1bo/immich-book) proved the idea (album -> justified layout -> react-pdf) and deserves credit for it. This project needs things that do not fit that codebase: automatic selection and scoring, date/place/people sources, Chromium-based print rendering with bleed and embedded fonts, a shared viewer, ordering, and a container. Its use of Immich's own `@immich/justified-layout-wasm` is carried over for the contact-sheet template.
