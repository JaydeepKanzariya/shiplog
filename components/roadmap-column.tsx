import Link from "next/link";
import type { Feedback } from "@/generated/prisma/client";
import { FeedbackStatusBadge } from "./feedback-status-badge";

export type RoadmapItem = Feedback & { product: { name: string; slug: string } };

/** Votes are shown but not cast here: this page is cached, so it can't know who is looking. */
export function RoadmapCard({ item }: { item: RoadmapItem }) {
  return (
    <article className="card card-lift relative p-5">
      <h3 className="text-xl wrap-anywhere">
        <Link href={`/feedback/${item.product.slug}#${item.id}`} className="after:absolute after:inset-0">
          {item.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-3 text-muted wrap-anywhere">{item.description}</p>
      <p className="mt-4 flex flex-wrap justify-between gap-x-3 text-sm text-muted">
        <span className="min-w-0 wrap-anywhere">{item.product.name}</span>
        <span className="tabular-nums text-signal">
          {item.upvoteCount} {item.upvoteCount === 1 ? "vote" : "votes"}
        </span>
      </p>
    </article>
  );
}

export function RoadmapColumn({ status, items }: { status: RoadmapItem["status"]; items: RoadmapItem[] }) {
  return (
    <section>
      <h2 className="flex items-center gap-2 text-base">
        <FeedbackStatusBadge status={status} />
        <span className="font-sans text-sm font-normal text-muted">
          {items.length} {items.length === 1 ? "request" : "requests"}
        </span>
      </h2>
      <ul className="mt-4 grid gap-4">
        {items.map((item) => (
          <li key={item.id}>
            <RoadmapCard item={item} />
          </li>
        ))}
      </ul>
      {!items.length && <p className="rounded-2xl border border-dashed border-border p-5 text-muted">Nothing here yet.</p>}
    </section>
  );
}
