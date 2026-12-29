# Next.js Topics Checklist: ShipLog

This lists every topic on the class board, **Fullstack Development: Next.js**, plus the assignment brief, along with what each one means and **where ShipLog covers it, and why**. Use it as a checklist while building and before submitting.

**Board outline:**
1. Introduction to full-stack frameworks
2. Next.js basics
3. CSR, SSG, SSR, ISR
4. Building APIs in Next.js using Prisma

**ShipLog in one line:** a product changelog and feedback platform (like Canny or Beamer). Teams publish updates, users upvote feature requests, and outside websites show the latest updates through an embeddable widget that calls the public API.

---

## 1. Introduction to full-stack frameworks

| Topic | What it means | Where it's covered in ShipLog |
|---|---|---|
| What is a full-stack framework? | **Frontend + backend = full stack**, in one project | README overview |
| Libraries vs frameworks | A library (React) does one job; a framework gives you the whole structure | README overview |
| The "plain React" stack | React for the UI, TanStack Router or React Router DOM for routing, Node.js and Express for the backend: three separate tools | README: why Next.js |
| What a full-stack framework provides | 1. **Routing** 2. **APIs**, both built in | ShipLog pages and `/api/v1` live in one app |
| Tier 1 frameworks | **Next.js**, Nuxt, SvelteKit, Remix | We use Next.js |
| Tier 2 frameworks | TanStack Start | Mention only |

- [ ] The README explains why Next.js is a full-stack framework

---

## 2. File-based routing

**Files + folders = URLs.** `app/(marketing)/about/page.tsx` → `/about`.

| # | Route type | Board example | ShipLog route | Why it's there | Done |
|---|---|---|---|---|---|
| 1 | **Static route** | `app/page.tsx` → `/` | `/`, `/about`, `/changelog`, `/docs` | Fixed pages | [x] |
| 2 | **Nested static route** | `agents/claude/page.tsx` → `/agents/claude` | `/dashboard/posts/new`, `/dashboard/feedback` | Admin sections nested under the dashboard | [x] |
| 3 | **Dynamic route** | `product/[paramName]` → `/product/1`, `/product/2` | `/changelog/[product]`, `/feedback/[product]`, `/dashboard/posts/[id]/edit` | One page template, many products and posts | [x] |
| 4 | **Multiple dynamic segments** | `docs/[category]/[sub-category]/[slug]` | `/changelog/[product]/[slug]`, e.g. `/changelog/pulse/dark-mode-is-here` | A post belongs to a product | [x] |
| 5 | **Catch-all route** | `[...slug]`: any number of segments, at any nesting depth | `/docs/[...slug]`, e.g. `/docs/api/updates`, `/docs/widget/install` | Docs are nested to different depths | [x] |
| 6 | **Optional catch-all route** | `[[...slug]]`: also matches the base path | `/roadmap/[[...status]]` → `/roadmap`, `/roadmap/planned`, `/roadmap/pulse/shipped` | Roadmap with optional filters | [x] |
| 7 | **Route groups** | `(auth)`, `(main)`, `(agents)` used to organise an admin dashboard | `(marketing)`, `(public)`, `(docs)`, `(admin)`. Not part of the URL | Each area has its own layout, like real SaaS apps | [x] |

### Layouts
The board's box drawing shows a shared layout of **header, page content and footer** wrapped around each route.

- [x] Root layout `app/layout.tsx`
- [x] `app/(marketing)/layout.tsx`: marketing navbar and footer
- [x] `app/(public)/layout.tsx`: product navbar and footer
- [x] `app/(docs)/docs/layout.tsx`: docs sidebar, with no database reads so docs stay fully static
- [x] `app/(admin)/dashboard/layout.tsx`: sidebar, and `dynamic = 'force-dynamic'` for every dashboard page

---

## 3. Rendering strategies

| Strategy | Board definition | Board diagram | ShipLog pages | Product reason (for the viva) | Done |
|---|---|---|---|---|---|
| **CSR**: Client-Side Rendering | The server sends a mostly empty HTML + JS; the browser fetches data and renders the UI | Request → minimal HTML + JS → browser renders | `LiveSearch` on `/changelog`, which fetches `GET /api/v1/posts?q=` | Results change with every keystroke | [x] |
| **SSR**: Server-Side Rendering | The server renders HTML on **every request**, then the browser hydrates it | Request → server builds the page with data → full HTML (watch the **TTFB**) | `/feedback/[product]` and all `/dashboard/*` | Personalised (the visitor's own votes) or live admin data that can't be cached | [x] |
| **SSG**: Static Site Generation | HTML is generated **at build time, once**, and served fast from a CDN | Build time generates HTML for all pages → CDN | `/`, `/about`, `/docs`, `/docs/[...slug]` | Changes only when the code is redeployed | [x] |
| **ISR**: Incremental Static Regeneration | Static, but regenerates on a timer | Cached HTML from the CDN → regenerates after **60s** | `/changelog`, `/changelog/[product]`, `/changelog/[product]/[slug]`, `/roadmap/...` | Public pages that need speed and search indexing; updates are posted now and then | [x] |

Code markers to look for:
- SSG: `generateStaticParams` with `dynamicParams = false` on docs.
- ISR: `export const revalidate = 60`. Dynamic routes, including `/roadmap/[[...status]]`, also need `generateStaticParams`, or they render on every request.
- SSR: `export const dynamic = 'force-dynamic'`, or reading `cookies()` or `searchParams`.
- CSR: `"use client"` with `useEffect` and `fetch`.

- [ ] The `next build` output shows each route as planned: static, ISR with a 60s revalidate, or dynamic
- [ ] The README has a rendering table with a **reason** for each page

---

## 4. Server Components vs Client Components

### Server Components (the default)
> A React component that runs **on the server**, not in the browser.

Use them for:
1. Fetching data and calling APIs
2. Talking to the database
3. Secure logic, keeping secrets safe
4. Rendering content fast

**Flow from the board:** user opens `/home` → Next.js runs `page.tsx` → fetches data / runs DB queries → React builds the component tree → **RSC payload** → HTML is generated and sent.

### Client Components (`"use client"`)
> A React component that runs **in the browser**, so it can handle interaction.

Use them for:
1. Clicking buttons
2. Typing in forms
3. Opening modals
4. Hooks

**Flow from the board:** user opens `/home` → Next.js runs `page.tsx` → React sees a `"use client"` component → **RSC payload** → initial HTML → browser gets the **HTML, RSC payload and client JS** → React **hydrates** the page → the UI becomes interactive.

| ShipLog Server Components | ShipLog Client Components |
|---|---|
| All pages and layouts, `PostCard`, `Timeline`, `RoadmapColumn`, `StatCard`, `DocsSidebar` | `LiveSearch`, `PostForm`, `FeedbackForm`, `ProductForm`, `UpvoteButton`, `PublishToggle`, `StatusSelect`, `DeleteButton`, `CopyEmbedCode`, `error.tsx` |

- [ ] `"use client"` only where the component needs to be interactive
- [ ] The README has a section on Server vs Client Components

---

## 5. Server Actions

> Server Actions are **server-only functions** that you can call **directly from your UI**, mainly through **forms** (`<form action={...}>`).

- **Query** → GET (reading data). ShipLog does this in Server Components and API routes.
- **Mutation** → POST, update, delete. ShipLog uses **Server Actions**.
- Benefits: **less boilerplate**, **safe**, **well suited to form submission**.
- Files start with **`"use server"`**: `actions/post.actions.ts`, `actions/feedback.actions.ts`, `actions/product.actions.ts`.

| Server Action | Used by | Done |
|---|---|---|
| `createPostAction` | New post form | [x] |
| `updatePostAction` | Edit post form | [x] |
| `deletePostAction` | Delete button | [x] |
| `togglePublishAction` | Publish switch | [x] |
| `createProductAction` | Product form | [x] |
| `submitFeedbackAction` | Feature request form | [x] |
| `toggleUpvoteAction` | Upvote button (creates the voter cookie; transaction) | [x] |
| `updateFeedbackStatusAction` | Status dropdown in the inbox | [x] |

---

## 6. API routes (built with Prisma)

| Method | Route | Done |
|---|---|---|
| GET / POST | `/api/v1/products` | [x] |
| GET / POST | `/api/v1/posts` | [x] |
| GET | `/api/v1/posts/[id]` | [x] |
| PUT | `/api/v1/posts/[id]` | [x] |
| PATCH | `/api/v1/posts/[id]` | [x] |
| DELETE | `/api/v1/posts/[id]` | [x] |
| GET / POST | `/api/v1/feedback` | [x] |
| PATCH / DELETE | `/api/v1/feedback/[id]` | [x] |
| GET / OPTIONS | `/api/v1/widget/[product]`: public widget feed with CORS | [x] |

- [x] Every response has the same shape `{ success, data | error, message }`
- [x] Correct status codes: 200, 201, 204, 400, 404, 409, 500
- [x] Invalid JSON and Zod errors return 400
- [x] **Prisma** and **Neon PostgreSQL**, with queries only in `lib/data/`
- [x] Postman collection committed in `/postman`
- [ ] `public/widget.js` works against the live API from `examples/widget-demo/index.html`, served from another origin (`npx serve examples/widget-demo -l 4000`)

### API routes vs Server Actions (the viva answer)

| Server Actions | API Routes |
|---|---|
| Changes from **ShipLog's own UI** | A **public interface** for **other** clients |
| `<form action={...}>`, with no fetch or JSON code | `fetch` from other websites (the **widget**), Postman, CI |
| Works without JavaScript | Explicit methods, status codes, CORS |
| Example: upvote, publish, submit feedback | Example: the widget on a customer's website |

Both call the same `lib/data` functions, so the logic exists once.

- [ ] The README explains the difference and links the widget demo

---

## 7. Assignment brief extras

- [ ] Database: full create, read, update and delete for posts; submit, list, change status and delete for feedback; create and list for products; add and remove for upvotes
- [ ] `npm run db:seed` can be re-run to reset the demo data
- [ ] The README lists the open dashboard and open API as limitations
- [ ] Environment variables: `.env.example` with `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_APP_URL`
- [ ] Error handling: `error.tsx`, `not-found.tsx`, `loading.tsx`, empty states
- [ ] README has every required section (see design doc §13)
- [ ] Deployed on Vercel with seed data
- [ ] Demo video, including the widget working on the plain HTML page from another origin

---

## Final coverage check

| Topic | Covered |
|---|---|
| Full-stack frameworks intro | [ ] |
| Static routes | [ ] |
| Nested static routes | [ ] |
| Dynamic routes | [ ] |
| Multiple dynamic segments | [ ] |
| Catch-all routes | [ ] |
| Optional catch-all routes | [ ] |
| Route groups | [ ] |
| Layouts | [ ] |
| CSR | [ ] |
| SSR | [ ] |
| SSG | [ ] |
| ISR (60s revalidate) | [ ] |
| Server Components | [ ] |
| Client Components (`"use client"`, hydration) | [ ] |
| Server Actions (`"use server"`, `action={}`) | [ ] |
| API routes with Prisma (GET, POST, PUT, PATCH, DELETE) | [ ] |
| API routes vs Server Actions | [ ] |
| Database CRUD | [ ] |
| `.env.example` and README | [ ] |
| Deployment and demo | [ ] |
