import { ROADMAP_STATUS_SLUGS } from "./constants";

export type RoadmapStatusSlug = keyof typeof ROADMAP_STATUS_SLUGS;
type RoadmapFilters = { product?: string; status?: RoadmapStatusSlug };

const isStatusSlug = (value: string): value is RoadmapStatusSlug => Object.hasOwn(ROADMAP_STATUS_SLUGS, value);

/**
 * Reads the segments of /roadmap/[[...status]]: nothing, a status, a product, or a product then a status.
 * Returns null when they don't fit. The caller still has to check that the product exists.
 */
export function parseRoadmapSegments(segments: string[] = []): RoadmapFilters | null {
  const [first, second] = segments;
  if (segments.length === 0) return {};
  if (segments.length === 1) return isStatusSlug(first) ? { status: first } : { product: first };
  if (segments.length === 2 && !isStatusSlug(first) && isStatusSlug(second)) return { product: first, status: second };
  return null;
}

export function roadmapPath({ product, status }: RoadmapFilters) {
  return ["/roadmap", product, status].filter(Boolean).join("/");
}
