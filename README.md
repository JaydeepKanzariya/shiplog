# ShipLog

A product changelog and feedback platform, like Canny or Beamer. A software team publishes updates, users request and upvote features, a public roadmap shows progress, and any website can show the latest updates with one script tag.

**Live:** https://shiplog-sigma-six.vercel.app

**Demo video:** https://youtu.be/C7cv7NZNxc8

| Try it | Link |
|---|---|
| Changelog | https://shiplog-sigma-six.vercel.app/changelog |
| Roadmap | https://shiplog-sigma-six.vercel.app/roadmap |
| Feedback board | https://shiplog-sigma-six.vercel.app/feedback |
| Docs | https://shiplog-sigma-six.vercel.app/docs |
| Dashboard | https://shiplog-sigma-six.vercel.app/dashboard |
| Widget feed (JSON) | https://shiplog-sigma-six.vercel.app/api/v1/widget/pulse |

## Why Next.js

React is a library for the UI. A "plain React" app also needs a router (React Router or TanStack Router) and a server (Node.js and Express). Next.js is a full-stack framework: routing and APIs are built in, so ShipLog's pages, Server Actions and REST API live in one project.

## Features

- Public changelog per product, with live search
- Feature requests with anonymous upvotes
- Public roadmap, filtered by product and status
- Dashboard: stats and charts, post create, edit, publish and delete, feedback inbox, products
- REST API under `/api/v1`
- Embeddable "What's new" widget
- API and widget docs, light and dark themes
- Link previews, `sitemap.xml` and `robots.txt`
- Skip link and keyboard-friendly navigation

## Tech stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, `next-themes` |
| Database | PostgreSQL on Neon |
| ORM | Prisma 7 with `@prisma/adapter-pg` |
| Validation | Zod |
| Hosting | Vercel |
| API testing | Postman collection in `postman/`, plus `requests.http` |

## Run it locally

You need Node.js 20.19+, 22.13+ or 24+, and a [Neon](https://neon.tech) database (the free tier is enough).

```bash
git clone https://github.com/JaydeepKanzariya/shiplog.git
cd shiplog
npm install
cp .env.example .env     # then fill in your database addresses
npm run db:migrate       # creates the tables
npm run db:seed          # adds sample data
npm run dev              # http://localhost:3000
```

> **Warning:** `npm run db:seed` erases every product, post, request and vote in the database that `DATABASE_URL` points to, then recreates the sample data. It is safe to run again on a demo database, never on one you care about.

### Servers and ports

There is no separate backend: Next.js serves the pages and the API together. The database is hosted on Neon, so there is nothing to start for it.

| What | Command | Address |
|---|---|---|
| Web and API, development | `npm run dev` | http://localhost:3000 (API under `/api/v1`) |
| Web and API, production build | `npm run build`, then `npm run start` | http://localhost:3000 |
| Database viewer (optional) | `npm run db:studio -- --port 5555` | http://localhost:5555 |
| Widget demo (optional) | `npx serve examples/widget-demo -l 4000` | http://localhost:4000 |

Port 3000 is the Next.js default. To use another one, run `npm run dev -- -p 3001` (the same works with `npm run start`), and set `NEXT_PUBLIC_APP_URL` to match so snippets and feed links point to it.

Run one of the two web servers at a time, and press `Ctrl+C` to stop. A local app pointed at the same database as the live site changes the live data.

### Environment variables

| Variable | What it is |
|---|---|
| `DATABASE_URL` | Neon pooled connection string (the host contains `-pooler`), used by the app |
| `DIRECT_URL` | Neon direct connection string, used for migrations |
| `NEXT_PUBLIC_APP_URL` | The app's public address, used in embed snippets and feed links. If empty, the Vercel production address or `http://localhost:3000` is used |

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm run start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Apply database migrations |
| `npm run db:seed` | Reset the sample data (see the warning above) |
| `npm run db:studio` | Browse the database |

## Routes

| Route | Routing concept | Rendering |
|---|---|---|
| `/`, `/about`, `/docs` | Static | SSG |
| `/docs/[...slug]` | Catch-all | SSG |
| `/changelog` | Static | ISR, 60s (search box is CSR) |
| `/changelog/[product]` | Dynamic | ISR, 60s |
| `/changelog/[product]/[slug]` | Multiple dynamic segments | ISR, 60s |
| `/roadmap/[[...status]]` | Optional catch-all | ISR, 60s |
| `/feedback` | Static, redirects to a product board | ISR |
| `/feedback/[product]` | Dynamic | SSR |
| `/dashboard`, `/dashboard/posts`, `/dashboard/posts/new`, `/dashboard/feedback`, `/dashboard/products` | Nested static | SSR |
| `/dashboard/posts/[id]/edit` | Dynamic | SSR |

Route groups `(marketing)`, `(public)`, `(docs)` and `(admin)` give each area its own layout without changing the URL.

## Rendering strategies

| Strategy | Pages | Why |
|---|---|---|
| **SSG** (built once) | Home, About, Docs | The content only changes when the code is deployed |
| **ISR** (cached, rebuilt after 60s) | Changelog, Roadmap | Public pages that need speed and search indexing, updated now and then. Changes made in the app or API also refresh them at once |
| **SSR** (built per request) | Feedback board, Dashboard | They show the visitor's own votes or live admin data, which can't be shared between visitors |
| **CSR** (fetched in the browser) | Changelog search | Results change with every key press |

## Server and Client Components

Pages and layouts are **Server Components**. They read the database on the server, keep secrets there and send no JavaScript for static parts. The server renders them into the **RSC payload** and HTML.

**Client Components** (`"use client"`) are used where the browser has to respond: forms, live search, the upvote button, the publish switch, the status dropdown, delete confirmation, the theme toggle and the copy button. The browser receives their HTML first, then **hydrates** it to make it interactive.

## Server Actions

Changes from ShipLog's own forms use Server Actions (`actions/`), each validated with Zod.

| Action | What it does |
|---|---|
| `createPostAction`, `updatePostAction`, `deletePostAction` | Manage posts |
| `togglePublishAction` | Publish or unpublish a post |
| `createProductAction` | Add a product |
| `submitFeedbackAction` | Submit a feature request |
| `toggleUpvoteAction` | Add or remove a vote (cookie and transaction) |
| `updateFeedbackStatusAction` | Move a request along the roadmap |

## API

Every response is `{ success, data, message }` or `{ success: false, error: { code, message, details } }`.

| Method | Route | Purpose |
|---|---|---|
| GET, POST | `/api/v1/products` | List and create products |
| GET, POST | `/api/v1/posts` | List (published only unless `status=all`) and create posts |
| GET, PUT, PATCH, DELETE | `/api/v1/posts/[id]` | Read, replace, change and delete a post |
| GET, POST | `/api/v1/feedback` | List and submit requests |
| PATCH, DELETE | `/api/v1/feedback/[id]` | Change status and delete |
| GET, OPTIONS | `/api/v1/widget/[product]` | Public feed with CORS: the latest five updates |

An unknown path under `/api/v1` returns a JSON 404.

Full examples are in the [API docs](https://shiplog-sigma-six.vercel.app/docs/api/updates) and the Postman collection.

> The API can't delete products, and each full Postman run adds one. Don't run it against a database you want to keep clean; `npm run db:seed` removes it, along with everything else.

### Server Actions or API routes?

| Server Actions | API routes |
|---|---|
| Changes from ShipLog's own UI | A public interface for other clients |
| `<form action={...}>`, no fetch or JSON code | `fetch` from other websites, Postman, CI |
| Work without JavaScript in forms | Explicit methods, status codes and CORS |

Both call the same functions in `lib/data/`, so the rules are written once.

## The widget

```html
<script
  src="https://shiplog-sigma-six.vercel.app/widget.js"
  data-product="pulse"
  defer
></script>
```

Put it in the page body where the updates should appear. `data-theme` can be `light`, `dark` or `auto` (the default). Each product's snippet is on `/dashboard/products`.

The widget is plain JavaScript in a Shadow DOM, so the page's styles and the widget's styles don't affect each other. It builds its content with `textContent` only. If the feed fails, nothing is shown and one warning appears in the console.

### Demo on another website

`examples/widget-demo/index.html` is a plain page standing in for a customer's site:

```bash
npx serve examples/widget-demo -l 4000
```

Open http://localhost:4000. The page loads the script and data from the live site, so it also tests CORS.

## Concepts covered

| Concept | Where |
|---|---|
| Full-stack framework | [Why Next.js](#why-nextjs) |
| Static and nested static routes | `/`, `/about`, `/docs`, `/dashboard/posts/new` |
| Dynamic routes and multiple segments | `/changelog/[product]`, `/changelog/[product]/[slug]` |
| Catch-all and optional catch-all | `/docs/[...slug]`, `/roadmap/[[...status]]` |
| Route groups and layouts | `(marketing)`, `(public)`, `(docs)`, `(admin)`, each with its own layout under one root layout |
| CSR, SSG, SSR and ISR | [Rendering strategies](#rendering-strategies) |
| Server and Client Components, hydration | [Server and Client Components](#server-and-client-components) |
| Server Actions | [Server Actions](#server-actions) |
| API routes (GET, POST, PUT, PATCH, DELETE) | [API](#api) |
| Structured responses and error handling | `lib/api-response.ts`, `app/error.tsx`, `app/not-found.tsx` |
| Database with Prisma | Four related models in `prisma/schema.prisma`, queried only from `lib/data/` |
| API routes or Server Actions | [Comparison](#server-actions-or-api-routes) |
| Environment variables | [Environment variables](#environment-variables), `.env.example` |

## Architecture decisions

| Decision | Why |
|---|---|
| All Prisma queries live in `lib/data/` | Pages, API routes and Server Actions share one set of rules |
| Revalidation lives in `lib/revalidate.ts` | API and UI changes refresh the same pages |
| Classic `revalidate` and `dynamic` settings, not `cacheComponents` | They match the rendering strategies this project demonstrates |
| Slugs don't change when a post is edited | Existing links keep working |
| Docs are TypeScript content, not database rows | They only change on deploy, so they can be static |
| Widget uses Shadow DOM, not an iframe | No height syncing and no extra page |

## Folder structure

```
actions/      Server Actions
app/          Pages and API routes, grouped by area
components/   UI components
content/      Docs text
lib/          Data layer, validation, errors, helpers
prisma/       Schema, migrations, seed
public/       widget.js
examples/     Widget demo page
postman/      API collection
docs/         Design, status and topic checklist
```

## Assumptions and limitations

- **No authentication.** Anyone can open the dashboard and call the API, including writes and drafts with `status=all`. A real product would put both behind sign-in. `npm run db:seed` restores the sample data.
- Products can be created and listed, but not edited or deleted.
- One vote per browser cookie; clearing cookies allows another.
- Post content is plain text, not rich text.
- No automated tests. The API is checked with the Postman collection.

## More

- [Design document](docs/superpowers/specs/2026-11-23-shiplog-design.md)
- [UI design](docs/DESIGN.md)
- [Project status](docs/STATUS.md)
- [Topics checklist](docs/TOPICS.md)

**Demo video:** [watch on YouTube](https://youtu.be/C7cv7NZNxc8)
