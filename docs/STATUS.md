# ShipLog — Status

*Last updated: 2026-12-30 · Deadline: 2026-12-31 23:59*

Live: https://shiplog-sigma-six.vercel.app

Topic checklist: [TOPICS.md](TOPICS.md) · Full spec: [design doc](superpowers/specs/2026-11-23-shiplog-design.md) · UI: [DESIGN.md](DESIGN.md)

## Branches

`main` always builds and is what gets deployed. Each phase has a short branch, merged into `main` when it works.

| # | Branch | Scope | Target | Status |
|---|---|---|---|---|
| 0 | `main` | Scaffold, Tailwind, Prisma schema and client | Dec 29 | Done, pushed |
| 1 | `feat/data-layer` | Migration, seed, `lib/` (data, Zod, errors, responses, revalidate) | Dec 29 | Done |
| 2 | `feat/api` | `/api/v1` routes and Postman collection | Dec 30 | Done |
| 3 | `feat/public-pages` | UI base, marketing and docs (SSG), changelog (ISR), live search (CSR). First Vercel deploy | Dec 30 | Done, deployed to Vercel |
| 4 | `feat/feedback-roadmap` | Roadmap, feedback board, upvotes | Dec 30 | Done |
| 5 | `feat/dashboard` | Dashboard pages and Server Actions | Dec 31 | Done |
| 6 | `feat/widget` | `widget.js`, demo page, embed snippet | Dec 31 | Done, checked on the live site |
| 7 | `docs/submission` | Loading and error states, polish, README, demo video | Dec 31 | Done |

## Submission

Project submitted on 2026-12-30.

- Repo: https://github.com/JaydeepKanzariya/shiplog
- Live app: https://shiplog-sigma-six.vercel.app
- Demo video: https://youtu.be/C7cv7NZNxc8

Optional for later: the live widget preview on the home page.

## Before merging a branch

- `npm run lint` and `npm run build` pass
- For pages: the `next build` route list matches the planned rendering
- This table and [TOPICS.md](TOPICS.md) are updated

## Blockers

- None
