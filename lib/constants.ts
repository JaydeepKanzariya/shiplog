export const POST_TYPES = ["FEATURE", "IMPROVEMENT", "FIX", "ANNOUNCEMENT"] as const;
export const POST_STATUSES = ["DRAFT", "PUBLISHED"] as const;
export const FEEDBACK_STATUSES = ["OPEN", "PLANNED", "IN_PROGRESS", "SHIPPED", "CLOSED"] as const;

export const FEEDBACK_STATUS_LABELS = {
  OPEN: "Open",
  PLANNED: "Planned",
  IN_PROGRESS: "In progress",
  SHIPPED: "Shipped",
  CLOSED: "Closed",
} as const;

/** Statuses shown on the public roadmap, keyed by their URL segment. CLOSED is never public. */
export const ROADMAP_STATUS_SLUGS = {
  open: "OPEN",
  planned: "PLANNED",
  "in-progress": "IN_PROGRESS",
  shipped: "SHIPPED",
} as const;

/** Product slugs that would be ambiguous in /roadmap/[[...status]]. */
export const RESERVED_PRODUCT_SLUGS = [...Object.keys(ROADMAP_STATUS_SLUGS), "closed"];

export const WIDGET_LIMIT = 5;

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/** Public address of the app, without a trailing slash. Server only: browsers can't read the Vercel variable. */
export const APP_URL = (
  process.env.NEXT_PUBLIC_APP_URL || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000")
).replace(/\/+$/, "");

export const NAV_LINKS = [
  { href: "/changelog", label: "Changelog" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/feedback", label: "Feedback" },
  { href: "/docs", label: "Docs" },
  { href: "/about", label: "About" },
  { href: "/dashboard", label: "Dashboard" },
];

export const POST_TYPE_LABELS = {
  FEATURE: "Feature",
  IMPROVEMENT: "Improvement",
  FIX: "Fix",
  ANNOUNCEMENT: "Announcement",
} as const;

export const POST_STATUS_LABELS = { DRAFT: "Draft", PUBLISHED: "Published" } as const;
