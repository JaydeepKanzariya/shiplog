import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/empty-state";
import { RoadmapCard, RoadmapColumn } from "@/components/roadmap-column";
import { FEEDBACK_STATUS_LABELS, ROADMAP_STATUS_SLUGS } from "@/lib/constants";
import { listFeedback } from "@/lib/data/feedback";
import { getProductBySlug } from "@/lib/data/products";
import { parseRoadmapSegments, roadmapPath, type RoadmapStatusSlug } from "@/lib/roadmap";

// ISR, like the changelog. A new request, vote or status change also refreshes it straight away.
export const revalidate = 60;

const STATUS_SLUGS = Object.keys(ROADMAP_STATUS_SLUGS) as RoadmapStatusSlug[];

/** Builds /roadmap and one page per status. Product pages are generated on their first visit. */
export function generateStaticParams() {
  return [{ status: [] }, ...STATUS_SLUGS.map((slug) => ({ status: [slug] }))];
}

type Props = PageProps<"/roadmap/[[...status]]">;

async function loadFilters(params: Props["params"]) {
  const filters = parseRoadmapSegments((await params).status);
  if (!filters) notFound();
  const product = filters.product ? await getProductBySlug(filters.product) : undefined;
  if (product === null) notFound();
  return { product, statusSlug: filters.status };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { product, statusSlug } = await loadFilters(params);
  const status = statusSlug && FEEDBACK_STATUS_LABELS[ROADMAP_STATUS_SLUGS[statusSlug]].toLowerCase();
  return {
    title: `${product ? `${product.name} roadmap` : "Roadmap"}${status ? `: ${status}` : ""}`,
    description: `What ${product?.name ?? "every team"} is considering, building and shipping.`,
  };
}

export default async function RoadmapPage({ params }: Props) {
  const { product, statusSlug } = await loadFilters(params);
  const items = await listFeedback({
    product: product?.slug,
    status: statusSlug && ROADMAP_STATUS_SLUGS[statusSlug],
    publicOnly: true,
  });

  const filters = [
    { label: "All", slug: undefined },
    ...STATUS_SLUGS.map((slug) => ({ label: FEEDBACK_STATUS_LABELS[ROADMAP_STATUS_SLUGS[slug]], slug })),
  ];

  return (
    <>
      <h1 className="text-[39px]">{product ? `${product.name} roadmap` : "Roadmap"}</h1>
      <p className="mt-3 max-w-[60ch] text-xl text-muted">
        What people asked for and how far along it is. Open a request to vote for it.
      </p>

      <nav aria-label="Status" className="mb-10 mt-6 flex flex-wrap gap-2">
        {filters.map(({ label, slug }) => (
          <Link
            key={label}
            href={roadmapPath({ product: product?.slug, status: slug })}
            aria-current={slug === statusSlug ? "page" : undefined}
            className="flex min-h-11 items-center rounded-full border border-border bg-surface px-4 hover:bg-surface-2 aria-[current=page]:border-text aria-[current=page]:bg-text aria-[current=page]:text-bg"
          >
            {label}
          </Link>
        ))}
      </nav>

      {!statusSlug ? (
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
          {Object.values(ROADMAP_STATUS_SLUGS).map((status) => (
            <RoadmapColumn key={status} status={status} items={items.filter((item) => item.status === status)} />
          ))}
        </div>
      ) : items.length ? (
        <>
          <h2 className="sr-only">Requests</h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <li key={item.id}>
                <RoadmapCard item={item} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <EmptyState title="Nothing here yet">Requests with this status will appear here.</EmptyState>
      )}
    </>
  );
}
