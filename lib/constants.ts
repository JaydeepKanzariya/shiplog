export const POST_TYPES = ["FEATURE", "IMPROVEMENT", "FIX", "ANNOUNCEMENT"] as const;
export const POST_STATUSES = ["DRAFT", "PUBLISHED"] as const;
export const FEEDBACK_STATUSES = ["OPEN", "PLANNED", "IN_PROGRESS", "SHIPPED", "CLOSED"] as const;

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

export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const NAV_LINKS = [
  { href: "/changelog", label: "Changelog" },
  { href: "/docs", label: "Docs" },
  { href: "/about", label: "About" },
];
