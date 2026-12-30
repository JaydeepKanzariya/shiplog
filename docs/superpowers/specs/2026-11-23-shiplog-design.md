# ShipLog — Design Document

*Web Dev Cohort 2026 · Next.js Full Stack Project · 2026-11-23*
*Submission deadline: 2026-12-31 23:59 · Evaluation: January 2027*

Live: https://shiplog-sigma-six.vercel.app · Progress: [STATUS.md](../../STATUS.md)

## 1. Intent

A small but complete full-stack Next.js app that shows **every concept from the class tldraw board and the assignment brief**, where **each concept is there because the product really needs it**. The rubric rewards being able to explain why each choice was made, and a real product gives real answers.

**The product:** ShipLog is a product changelog and feedback platform, similar to Canny, Beamer or LaunchNotes.
- A software team publishes **product updates** ("v2.3: dark mode is here") for one or more products.
- Users read the **public changelog**, submit **feature requests** and **upvote** them.
- A public **roadmap** shows requests by status: planned, in progress, shipped.
- The team manages posts, feedback and products from an **admin dashboard**.
- Any outside website can show the latest updates with an **embeddable widget** that calls ShipLog's **public API**.

**Sources checked:** every image on the class tldraw board, plus the assignment brief. The board covers full-stack framework basics, file-based routing (static, nested, dynamic, multiple dynamic segments, catch-all, optional catch-all, route groups), layouts, CSR/SSR/SSG/ISR, Server vs Client Components (RSC payload, hydration), Server Actions (`"use server"`, `action={}`), and building APIs with Prisma. Nothing beyond these is required (no middleware, parallel or intercepting routes).

## 2. Goals, non-goals and anti-goals

**Goals**
- Cover every board and brief topic (checklist in §12 and in `TOPICS.md`).
- Give a real-world reason for each rendering strategy, documented in the README.
- Provide a versioned REST API (`/api/v1`) with GET, POST, PUT, PATCH and DELETE, one response shape, correct status codes, and a **real outside consumer** (the widget).
- Use Server Actions for every change made through ShipLog's own forms.
- Deploy to Vercel, with seed data so evaluators see real content right away.
- Write a README covering every section the brief requires, plus `.env.example` and a Postman collection.

**Non-goals**
- Authentication or user accounts. The dashboard and the API are open; this is listed as a limitation.
- Multi-tenant organisations, billing, email notifications, rich-text editor, image uploads.
- Automated test suites. Manual Postman collection only.

**Anti-goals** (failure even if the app technically works)
- A rendering strategy that can't be explained in product terms.
- Prisma queries duplicated across API routes, actions and pages.
- Any crash on an empty database, unknown URL, invalid input or bad JSON.
- README setup steps that don't work on a fresh clone.

## 3. Tech stack (decided)

| Concern | Choice |
|---|---|
| Framework | Next.js latest stable (15 or 16), **App Router**, TypeScript |
| Caching model | Classic route segment config (`revalidate`, `dynamic`, `generateStaticParams`), as taught in class. **Do not enable `cacheComponents` / `"use cache"`** |
| Styling | Tailwind CSS |
| Database | PostgreSQL on Neon (free tier) |
| ORM | Prisma 7 (8 became generally available on 2026-12-25, too new for this deadline), with the `@prisma/adapter-pg` driver adapter |
| Validation | Zod |
| Deployment | Vercel |
| API testing | Postman collection in `/postman`, plus `requests.http` |

**Prerequisites for the student:** Node.js 20+, Git with a GitHub account, a Neon account and a Vercel account.

## 4. Data model

```prisma
enum PostType       { FEATURE IMPROVEMENT FIX ANNOUNCEMENT }
enum PostStatus     { DRAFT PUBLISHED }
enum FeedbackStatus { OPEN PLANNED IN_PROGRESS SHIPPED CLOSED }

model Product {
  id          String     @id @default(cuid())
  name        String
  slug        String     @unique
  description String
  websiteUrl  String?
  posts       Post[]
  feedback    Feedback[]
  createdAt   DateTime   @default(now())
}

model Post {                         // a changelog entry
  id          String     @id @default(cuid())
  productId   String
  product     Product    @relation(fields: [productId], references: [id], onDelete: Cascade)
  title       String
  slug        String
  summary     String                 // one-line, used in lists and the widget
  content     String                 // plain text, paragraphs split on blank lines
  type        PostType
  version     String?                // e.g. "v2.3.0"
  status      PostStatus @default(DRAFT)
  publishedAt DateTime?
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
  @@unique([productId, slug])
  @@index([status, publishedAt])
}

model Feedback {                     // a feature request
  id          String         @id @default(cuid())
  productId   String
  product     Product        @relation(fields: [productId], references: [id], onDelete: Cascade)
  title       String
  description String
  authorName  String
  status      FeedbackStatus @default(OPEN)
  upvoteCount Int            @default(0)
  votes       Upvote[]
  createdAt   DateTime       @default(now())
  updatedAt   DateTime       @updatedAt
  @@index([productId, status])
}

model Upvote {
  id         String   @id @default(cuid())
  feedbackId String
  feedback   Feedback @relation(fields: [feedbackId], references: [id], onDelete: Cascade)
  voterId    String                   // anonymous id from an httpOnly cookie
  createdAt  DateTime @default(now())
  @@unique([feedbackId, voterId])     // one vote per visitor per request
}
```

- **Slugs** are generated from the title (unique per product; a number is appended if one clashes) and stay the same when a post is edited, so links don't break.
- **Publishing** sets `publishedAt` the first time a post is published.
- **Upvoting** toggles: a second click removes the vote. The upvote row and `upvoteCount` change together in one Prisma transaction.
- **Seed** (`prisma/seed.ts`): 3 products (e.g. "Pulse Analytics", "Nimbus CLI", "Orbit Mobile"), about 15 posts across all types (a few drafts), about 15 feedback items across all statuses with upvotes. The script is **safe to re-run**: it deletes all products (posts, feedback and upvotes cascade) and recreates the sample data, so `npm run db:seed` also resets the live demo. ISR pages catch up within 60 seconds. It erases everything in the database that `DATABASE_URL` points to, and the README says so.
- **Docs content** (API docs and widget guide) is static TypeScript content in `content/docs.ts`, not stored in the database. That's what makes it a good fit for SSG.

## 5. Routes and pages

### Folder layout

```
app/
├─ layout.tsx                              Root layout (html, body, fonts, theme)
├─ not-found.tsx                           Global 404
├─ error.tsx                               Global error boundary ("use client")
├─ (marketing)/                            Route group — marketing pages
│  ├─ layout.tsx                           Marketing navbar + footer
│  ├─ page.tsx                             /
│  └─ about/page.tsx                       /about
├─ (public)/                               Route group — public product pages
│  ├─ layout.tsx                           Public navbar (product switcher) + footer
│  ├─ changelog/
│  │  ├─ page.tsx                          /changelog
│  │  └─ [product]/
│  │     ├─ page.tsx                       /changelog/pulse
│  │     └─ [slug]/
│  │        ├─ page.tsx                    /changelog/pulse/dark-mode-is-here
│  │        └─ not-found.tsx
│  ├─ roadmap/[[...status]]/page.tsx       /roadmap, /roadmap/planned, /roadmap/pulse/shipped …
│  └─ feedback/
│     ├─ page.tsx                          /feedback (redirects to the first product's board)
│     └─ [product]/{layout,loading,page}   /feedback/pulse. The layout holds the form and the 404 check
├─ (docs)/                                 Route group — documentation
│  └─ docs/
│     ├─ layout.tsx                        Docs sidebar from content/docs.ts, no database reads
│     ├─ page.tsx                          /docs
│     └─ [...slug]/page.tsx                /docs/api/updates, /docs/widget/install …
├─ (admin)/                                Route group — management
│  └─ dashboard/
│     ├─ layout.tsx                        Sidebar layout, dynamic = 'force-dynamic' for every dashboard page
│     ├─ (lists)/                          Route group, so loading.tsx skips the post form pages
│     │  ├─ loading.tsx
│     │  ├─ page.tsx                       /dashboard (stats overview)
│     │  ├─ posts/page.tsx                 /dashboard/posts
│     │  ├─ feedback/page.tsx              /dashboard/feedback (inbox)
│     │  └─ products/page.tsx              /dashboard/products
│     └─ posts/
│        ├─ new/page.tsx                   /dashboard/posts/new
│        └─ [id]/edit/page.tsx             /dashboard/posts/abc123/edit, outside loading.tsx so it can 404
├─ opengraph-image.tsx, sitemap.ts, robots.ts   Link previews and search engines
└─ api/v1/ …                               see §8, plus [...path] for a JSON 404
public/
└─ widget.js                               Embeddable script (vanilla JS)
examples/widget-demo/
└─ index.html                              Plain HTML "customer website", served from another origin
```

### Page table

| Route | Routing concept | Rendering | Why (product reason) |
|---|---|---|---|
| `/` | Static | **SSG** | The marketing landing page never changes between deploys |
| `/about` | Static | **SSG** | Static project and concept explanation |
| `/docs` | Static | **SSG** | Docs index |
| `/docs/[...slug]` | **Catch-all** | **SSG**: `generateStaticParams` from `content/docs.ts`, `dynamicParams = false` | API docs change only when the code is redeployed. Nested paths of any depth, unknown paths give a 404. E.g. `/docs/api/updates`, `/docs/api/feedback`, `/docs/widget/install`, `/docs/widget/customize` |
| `/changelog` | Static | **ISR**, `revalidate = 60` | Public page that must be fast and indexed by search engines; new posts appear now and then |
| `/changelog` search box | — | **CSR** (`LiveSearch`) | Results change with every keystroke; the browser fetches `GET /api/v1/posts?q=` |
| `/changelog/[product]` | **Dynamic** | **ISR** with `generateStaticParams` for all products | One product's update timeline |
| `/changelog/[product]/[slug]` | **Multiple dynamic segments** | **SSG + ISR**: `generateStaticParams` for published posts, `revalidate = 60`, `dynamicParams = true` | Read far more than written. Built ahead of time; new posts are generated on their first request. Unknown product or slug, or a draft, gives a 404 |
| `/roadmap/[[...status]]` | **Optional catch-all** | **ISR**, `revalidate = 60` plus `generateStaticParams` | `generateStaticParams` returns the base path and the four status paths; product paths are generated on their first request. Without it, Next.js would render this dynamic route on every request. `/roadmap` shows all products and statuses; `/roadmap/planned` one status; `/roadmap/pulse` one product; `/roadmap/pulse/shipped` both. Rules in §5.1 |
| `/feedback` | Static | **ISR** | Redirects to the first product's board, so the navbar can link to it |
| `/feedback/[product]` | Dynamic | **SSR** (reads the `voterId` cookie with `getVoterId()`) | Must show this visitor's own "voted" state and live vote counts, which can't be cached across users |
| `/dashboard` | Nested static | **SSR** | Live stats: counts of posts, drafts, open feedback and top-voted items |
| `/dashboard/posts` | Nested static | **SSR**, reads `searchParams` (`?q=&product=&status=&type=`) | The admin list must be live, drafts included, filtered per request |
| `/dashboard/posts/new` | Nested static | SSR with a Server Action form | Create a post |
| `/dashboard/posts/[id]/edit` | Dynamic | **SSR** with a Server Action form | Must load the latest data; `notFound()` for an unknown id |
| `/dashboard/feedback` | Nested static | **SSR**, `searchParams` (`?product=&status=`) | Live inbox; change status inline |
| `/dashboard/products` | Nested static | **SSR** with a Server Action form | List and create products |

#### 5.1 Optional catch-all rules (`/roadmap/[[...status]]`)
- 0 segments: everything.
- 1 segment: if it's a status slug (`open`, `planned`, `in-progress`, `shipped`), filter by status; otherwise treat it as a product slug. If it's neither, 404.
- 2 segments: `[product]/[status]`; both must be valid, otherwise 404.
- 3 or more segments: 404.
- `CLOSED` requests are never shown on the public roadmap.

**Dashboard rendering:** `(admin)/dashboard/layout.tsx` exports `dynamic = 'force-dynamic'`, which applies to every page under it. Without it, pages that don't read `searchParams` or cookies (such as `/dashboard/products` and `/dashboard/posts/new`) would be built as static pages and show old data.

**Layouts:** root; `(marketing)` with marketing navbar; `(public)` with product navbar; `(docs)/docs` with docs sidebar and no database reads; `(admin)/dashboard` with sidebar. The route groups organise folders without changing URLs.

**Loading and errors:** `loading.tsx` in `/feedback` and the dashboard `(lists)` group (not on ISR pages, where it would hide prebuilt content until JavaScript runs); `not-found.tsx` at the root and in the post detail folder; `error.tsx` at the root.

**Metadata:** static `metadata` on static pages; `generateMetadata` on the product, post and docs pages.

## 6. Server Components vs Client Components

**Server Components (default):** all pages and layouts, `PostCard`, `Timeline`, `RoadmapColumn`, `StatCard`, `DocsSidebar`. They read the database through `lib/data`, keep `DATABASE_URL` on the server, and send no JavaScript for static parts.

**Client Components** (`"use client"`), only where the browser has to respond to the user:

| Component | Why it's a Client Component |
|---|---|
| `LiveSearch` | `useState` and `useEffect` with a debounce; fetches from the API (CSR) |
| `PostForm` | `useActionState` for field errors, `useFormStatus` for the pending button |
| `FeedbackForm` | Same as `PostForm` |
| `ProductForm` | Same as `PostForm` |
| `UpvoteButton` | `useOptimistic` for an instant vote count, then calls the action |
| `PublishToggle` | `useOptimistic` toggle that calls an action |
| `StatusSelect` | Changes feedback status inline in the inbox |
| `DeleteButton` | Confirm dialog before calling the delete action |
| `CopyEmbedCode` | Copies the widget `<script>` snippet to the clipboard |
| `error.tsx` | Next.js requires error boundaries to be Client Components |

The README explains this split, along with the board's RSC payload and hydration flow.

## 7. Data layer (written once, used by everything)

```
lib/
├─ db.ts                  Single shared PrismaClient (globalThis cache in dev)
├─ data/products.ts       listProducts, getProductBySlug, createProduct
├─ data/posts.ts          listPosts(filters), getPostById, getPublishedPost(productSlug, slug),
│                         createPost, updatePost, replacePost, deletePost, setPostStatus
├─ data/feedback.ts       listFeedback(filters), createFeedback, updateFeedbackStatus,
│                         deleteFeedback, toggleUpvote(feedbackId, voterId), getVotedIds(voterId, ids)
├─ data/stats.ts          getDashboardStats, getDashboardCharts
├─ validations.ts         Zod: productSchema, postSchema, postPatchSchema, feedbackSchema,
│                         feedbackStatusSchema, list-query schemas
├─ api-response.ts        ok(), created(), fail(), handleApiError(), withCors()
├─ errors.ts              NotFoundError, ConflictError, ValidationError, describeError (shared by API and actions)
├─ action-state.ts        ActionState type, safe to import in Client Components
├─ action-error.ts        actionError: turns a thrown error into an ActionState
├─ roadmap.ts             parseRoadmapSegments, roadmapPath (the rules in §5.1)
├─ revalidate.ts          revalidatePostPaths(post), revalidateFeedbackPaths(feedback)
├─ voter.ts               getVoterId() — read-only, returns null if there is no cookie; used by pages
│                         getOrCreateVoterId() — sets an httpOnly cookie, 1-year expiry; Server Actions only
├─ slug.ts                slugify + per-product uniqueness
└─ constants.ts           POST_TYPES, FEEDBACK_STATUSES, status↔URL slug maps, WIDGET_LIMIT = 5
```

**No Prisma calls appear outside `lib/data/`.** Pages, API routes and Server Actions all call these functions. Revalidation is centralised in `lib/revalidate.ts`, so API routes and actions refresh the same paths.

**Voter cookie:** Next.js lets a page read cookies but not set them. `/feedback/[product]` therefore calls `getVoterId()`, and a visitor without a cookie simply has no votes yet. The cookie is created on the first upvote, inside `toggleUpvoteAction`.

## 8. API routes (`/api/v1`)

**Response shape (always):**
```json
{ "success": true,  "data": { }, "message": "Post created" }
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Invalid input", "details": [ ] } }
```

| Method | Route | Purpose | Success | Errors |
|---|---|---|---|---|
| GET | `/api/v1/products` | List products | 200 | — |
| POST | `/api/v1/products` | Create a product | 201 | 400, 409 duplicate slug |
| GET | `/api/v1/posts?product=&type=&status=&q=&limit=` | List posts. **Published only by default**; `status=all` includes drafts | 200 | 400 bad query |
| POST | `/api/v1/posts` | Create a post | 201 | 400, 404 product, 409 |
| GET | `/api/v1/posts/[id]` | One post | 200 | 404 |
| PUT | `/api/v1/posts/[id]` | Replace all editable fields | 200 | 400, 404 |
| PATCH | `/api/v1/posts/[id]` | Partial update, e.g. `{ "status": "PUBLISHED" }` | 200 | 400, 404 |
| DELETE | `/api/v1/posts/[id]` | Delete a post | 200 `{ id }` | 404 |
| GET | `/api/v1/feedback?product=&status=` | List feedback | 200 | 400 |
| POST | `/api/v1/feedback` | Submit a feature request | 201 | 400, 404 product |
| PATCH | `/api/v1/feedback/[id]` | Change status | 200 | 400, 404 |
| DELETE | `/api/v1/feedback/[id]` | Delete a request | 200 | 404 |
| GET | `/api/v1/widget/[product]` | **Public widget feed**: the latest 5 published posts (title, summary, type, version, date, URL) | 200 with CORS `*` and `Cache-Control: s-maxage=60, stale-while-revalidate` | 404 |
| OPTIONS | `/api/v1/widget/[product]` | CORS preflight | 204 | — |

- `handleApiError`: `ZodError` → 400, invalid JSON → 400, `NotFoundError` → 404, Prisma P2002 → 409, anything else → 500 with a generic message, logged on the server.
- API routes that change data call `lib/revalidate.ts`, so changes made through the API also refresh the ISR pages.
- **Who uses the API:**
  1. `public/widget.js` on any outside website: the **real outside consumer**.
  2. The `LiveSearch` Client Component (CSR).
  3. Postman, CI scripts or a future mobile app (full CRUD).

### Embeddable widget
- `public/widget.js` is plain JavaScript. It reads `data-product` and the optional `data-theme` (`light`, `dark` or `auto`, the default) from its own `<script>` tag and takes ShipLog's address from that tag's `src` (`new URL(document.currentScript.src).origin`), so it needs no environment variable. It fetches `{origin}/api/v1/widget/{product}` and draws a small "What's new" card with links back to the changelog.
- `examples/widget-demo/index.html` is a plain HTML page standing in for a customer's website. Its `<script>` tag uses the full URL of the deployed `widget.js`. It is kept out of `public/` on purpose: served by ShipLog itself, it would be same-origin and never test CORS. Run it with `npx serve examples/widget-demo -l 4000` and show `localhost:4000` in the demo video.
- `/dashboard/products` shows the embed snippet for each product, with a `CopyEmbedCode` button.

## 9. Server Actions (`"use server"`)

Files: `actions/post.actions.ts`, `actions/feedback.actions.ts`, `actions/product.actions.ts`, each starting with `"use server"`.

| Action | Called from | After success |
|---|---|---|
| `createPostAction(prev, formData)` | `PostForm` (new) | revalidate post paths → redirect `/dashboard/posts` |
| `updatePostAction(prev, formData)`, post id in a hidden field | `PostForm` (edit) | refuses to save over a post changed since the form opened; revalidate → redirect |
| `deletePostAction(id)` | `DeleteButton` | revalidate |
| `togglePublishAction(id, status)`, the status wanted, so a repeat can't undo it | `PublishToggle` | set `publishedAt` on first publish; revalidate |
| `createProductAction(prev, formData)` | `ProductForm` | duplicate names are refused; revalidate the public pages and `/dashboard/products` |
| `submitFeedbackAction(prev, formData)`, product id in a hidden field | `FeedbackForm` on `/feedback/[product]` | revalidate feedback and roadmap paths |
| `toggleUpvoteAction(feedbackId)` | `UpvoteButton` | reads or creates the `voterId` cookie with `getOrCreateVoterId()`; transaction; revalidate |
| `updateFeedbackStatusAction(id, status)` | `StatusSelect` in the inbox | revalidate the roadmap (an item moving to "shipped" appears there) |

Forms that use `useActionState` pass ids in hidden fields, not with `.bind()`: in Next 16.5.3 a bound action posted without JavaScript never gets a response. They share `useSafeAction`, which keeps typed text when the connection drops and lets `redirect()` through.

Every action validates with Zod and returns `{ success, errors?, message }` for `useActionState`. Actions never throw raw errors to the client.

### API routes vs Server Actions (for the viva)

| | Server Actions | API Routes |
|---|---|---|
| Used for | Changes from **ShipLog's own UI** | A **public HTTP interface** for **other** clients |
| Called by | `<form action={...}>` or a direct call from a Client Component | `fetch` from other websites (widget), Postman, CI, mobile |
| Boilerplate | None: no URL, no fetch, no JSON parsing | Explicit methods, status codes, JSON, CORS |
| Works without JS | Yes (progressive enhancement) | No |
| Can read cookies or redirect | Directly (`cookies()`, `redirect()`) | Through the response |
| In ShipLog | Create, edit, publish and delete posts; products; submit feedback; upvote; change status | Widget feed, live search, full CRUD for outside clients |

Both call the **same `lib/data` functions**, so the logic exists once. The rule of thumb from class: **reads use Server Components; mutations from our own UI use Server Actions; an interface for anyone else uses API routes.**

## 10. Other parts

- **Environment variables** (documented in `.env.example`):
  - `DATABASE_URL`: Neon pooled connection.
  - `DIRECT_URL`: Neon direct connection, used for migrations.
  - `NEXT_PUBLIC_APP_URL`: used in embed snippets and in the post URLs returned by the widget feed.

  The app fails at startup with a clear message if `DATABASE_URL` is missing. `DIRECT_URL` is only needed for migrations, and `NEXT_PUBLIC_APP_URL` falls back to the Vercel address or `http://localhost:3000`.
- **Scripts:** `dev`, `build` (`prisma generate && next build`), `start`, `lint`, `db:migrate`, `db:seed`, `db:studio`.
- **Empty states:** every list has a friendly empty message.
- **Accessibility:** form labels, focus styles, `aria-pressed` on the upvote button, alt text.

## 11. Rendering decisions summary

| Strategy | Pages | Product reason |
|---|---|---|
| SSG | `/`, `/about`, `/docs`, `/docs/[...slug]` | Content changes only when the code is redeployed |
| ISR, 60s | `/changelog`, `/changelog/[product]`, `/changelog/[product]/[slug]`, `/roadmap/[[...status]]` | Public pages that need speed and search indexing; the data changes now and then. Changes also refresh right away through `revalidatePath` |
| SSR | `/feedback/[product]`, all `/dashboard/*` | Personalised (voter cookie) or admin data that must be live |
| CSR | `LiveSearch` | Interactive results on every keystroke |

## 12. Concept coverage checklist

| Concept | Where |
|---|---|
| Full-stack frameworks intro | README overview |
| Static routes | `/`, `/about`, `/changelog`, `/docs` |
| Nested static routes | `/dashboard/posts/new`, `/dashboard/feedback` |
| Dynamic routes | `/changelog/[product]`, `/feedback/[product]`, `/dashboard/posts/[id]/edit` |
| Multiple dynamic segments | `/changelog/[product]/[slug]` |
| Catch-all | `/docs/[...slug]` |
| Optional catch-all | `/roadmap/[[...status]]` |
| Route groups | `(marketing)`, `(public)`, `(docs)`, `(admin)` |
| Layouts | Root and four area layouts |
| CSR / SSR / SSG / ISR | §11 |
| Server vs Client Components | §6 |
| API routes with GET, POST, PUT, PATCH, DELETE | §8 |
| Structured responses and error handling | `api-response.ts`, `error.tsx`, `not-found.tsx` |
| Database with Prisma | Neon Postgres, 4 related models, `lib/data` |
| Server Actions with `"use server"` | §9 |
| API routes vs Server Actions | §9 table, README, widget demo |
| Env variables, `.env.example` | §10 |

## 13. README contents (required by the brief)

Title; overview; tech stack; features; how to run locally; env vars; database setup (Neon → migrate → seed); routes/pages table; API routes table; Server Actions table; rendering strategies with reasons (§11); concepts covered (§12); **Architecture decisions** section; folder structure; widget demo instructions; assumptions and limitations; live link; demo video link.

## 14. Build order

1. Scaffold the app, set up Tailwind and Prisma, connect Neon, migrate and seed.
2. `lib/` data layer, Zod schemas, errors, response helpers, revalidate helpers.
3. API routes `/api/v1/*`, tested with the Postman collection.
4. Marketing and docs pages (SSG).
5. Changelog pages (ISR) and `LiveSearch` (CSR).
6. Roadmap (optional catch-all) and feedback board (SSR, upvotes, feedback form).
7. Dashboard (SSR) and all Server Actions.
8. Widget (`widget.js` and the demo page) and embed snippet.
9. Loading, error and not-found screens, metadata, empty states, styling polish.
10. README, `.env.example`, Vercel deploy and demo video.

## 15. Assumptions and limitations

- **No authentication:** anyone can open `/dashboard`, and anyone can call the API, including POST, PUT, PATCH and DELETE, and read drafts with `status=all`. In production the dashboard would sit behind auth (for example Auth.js or Neon Auth) and the API's write methods and drafts would need an API key. During evaluation, `npm run db:seed` restores the sample data if someone changes it.
- Products can be created and listed but not edited or deleted. Posts have full CRUD.
- Upvotes are anonymous, one per browser cookie. Clearing cookies allows another vote, which is acceptable for a demo.
- Post content is plain text, not a rich-text editor.
- ISR uses a 60s window, and pages also refresh right away through `revalidatePath` after changes.

## 16. Calls made by the designer

- The public API returns published posts only unless `status=all` is passed. Drafts give a 404 on public pages.
- Slugs don't change when a post is edited.
- Search matches title, summary and content, case-insensitive.
- Upvoting toggles.
- `CLOSED` feedback is hidden from the public roadmap.
- The widget shows 5 posts.

## 17. Left to the builder

Visual design and palette, component styling, seed content wording, docs page text, debounce timing, and toast and confirm-dialog details.
