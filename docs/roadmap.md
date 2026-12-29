# Roadmap

What has been built, and what comes next. How a milestone is specified and delivered: [milestones/README.md](milestones/README.md). The specs of finished milestones are in the git history (`git log -- docs/milestones`).

| Milestone | Scope | Status |
|---|---|---|
| D0 design | App UI and book template canvases; decisions in [design.md](design.md) | done |
| M0 scaffold | pnpm workspace, Fastify + Vite, SQLite via drizzle, admin login, Immich connection test, Dockerfile, compose, CI, first GHCR image | done |
| M1 album to PDF | Album source, chronological auto-pagination on the template library, page editor (swap, remove, reorder, template, caption, undo), Chromium proof and print PDFs | done |
| M2 selection engine | Scoring (sharpness, exposure, aesthetic proxy, people), near-duplicate collapse, diversity picking, explainable in/out review page, alternates, weight presets | done |
| M3 trips, places, people | Chapters from Immich place metadata (city/region/country) with geo clustering as fallback, trip suggestions from date + place gaps, per-chapter highlight budgets so a 3,600-photo trip still fits the page target, chapter openers (place, dates), person filters, face-aware crops | done |
| M4 print-ready + viewer | Vendor presets, bleed/trim/spine, cover PDF, 300 ppi checks, public token viewer | done |
| M5 Lulu ordering | Sandbox flow end to end, cost quote, public PDF URLs, order tracking | done |
| M6 designer | Free-form slots, text boxes, snapping, undo/redo, keyboard navigation, cover designer | done |
| M7 optional AI + polish | Claude captions/titles/best-of-burst (opt-in, bring your own key, thumbnails only), pet as smart query, themes, map pages, QR colophon, notifications, plus the items earlier milestones deferred: tray drag-and-drop, multi-selection, rotation snapping, cover safety check, Lulu webhooks, order import, several books per order, auto preview on share | done |
| F1 CEWE (fork) | Every CEWE FOTOBUCH as a format from CEWE's template generator data: metric sizes, 26 + 4n pages, spine-side bleed cut, cover from the spine table, PDF 1.3 with transparency flattened, upload card; captioned-only selection rule | done |
| F2 German | German printed pages (dates, chapter titles, countries) and interface (`apps/web/src/i18n`); date and place under every photo as a per-book choice | done |
| F3 | German hyphenation; more selection filters (whole library, Immich likes); the remaining Lulu order texts in German | next |
