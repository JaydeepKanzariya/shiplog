# ShipLog — Status

*Last updated: 2026-12-29 · Deadline: 2026-12-31 23:59*

Topic checklist: [TOPICS.md](TOPICS.md) · Full spec: [design doc](superpowers/specs/2026-11-23-shiplog-design.md) · UI: [DESIGN.md](DESIGN.md)

## Branches

`main` always builds and is what gets deployed. Each phase has a short branch, merged into `main` when it works.

| # | Branch | Scope | Target | Status |
|---|---|---|---|---|
| 0 | `main` | Scaffold, Tailwind, Prisma schema and client | Dec 29 | Done, pushed |
| 1 | `feat/data-layer` | Migration, seed, `lib/` (data, Zod, errors, responses, revalidate) | Dec 29 | Next |
| 2 | `feat/api` | `/api/v1` routes and Postman collection | Dec 30 | Not started |
| 3 | `feat/public-pages` | UI base, marketing and docs (SSG), changelog (ISR), live search (CSR). First Vercel deploy | Dec 30 | Not started |
| 4 | `feat/feedback-roadmap` | Roadmap, feedback board, upvotes | Dec 30 | Not started |
| 5 | `feat/dashboard` | Dashboard pages and Server Actions | Dec 31 | Not started |
| 6 | `feat/widget` | `widget.js`, demo page, embed snippet | Dec 31 | Not started |
| 7 | `docs/submission` | Loading and error states, polish, README, demo video | Dec 31 | Not started |

## Before merging a branch

- `npm run lint` and `npm run build` pass
- For pages: the `next build` route list matches the planned rendering
- This table and [TOPICS.md](TOPICS.md) are updated

## Blockers

- `.env` needs the two Neon connection strings (needed for the migration in phase 1)
