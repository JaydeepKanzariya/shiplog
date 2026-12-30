import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/button-link";
import { EmptyState } from "@/components/empty-state";
import { FeedbackStatusBadge } from "@/components/feedback-status-badge";
import { StatCard } from "@/components/stat-card";
import { StatusDonut } from "@/components/status-donut";
import { VoteBars } from "@/components/vote-bars";
import { getDashboardCharts, getDashboardStats } from "@/lib/data/stats";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const [{ products, posts, drafts, openFeedback, topFeedback }, { requestsByStatus, votesByProduct }] =
    await Promise.all([getDashboardStats(), getDashboardCharts()]);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[31px]">Overview</h1>
        <ButtonLink href="/dashboard/posts/new">New post</ButtonLink>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Products" value={products} href="/dashboard/products" />
        <StatCard label="Posts" value={posts} href="/dashboard/posts" />
        <StatCard label="Drafts" value={drafts} href="/dashboard/posts?status=DRAFT" />
        <StatCard label="Open requests" value={openFeedback} href="/dashboard/feedback?status=OPEN" />
      </div>

      {/* Nothing to draw until there is at least one request. */}
      {votesByProduct.length > 0 && (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <StatusDonut items={requestsByStatus} />
          <VoteBars items={votesByProduct} />
        </div>
      )}

      <h2 className="mt-10 text-[25px]">Top requests</h2>
      {topFeedback.length ? (
        <ol className="card mt-4 divide-y divide-border">
          {topFeedback.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
              <span className="w-10 text-center font-semibold tabular-nums text-signal">
                {item.upvoteCount}
                <span className="sr-only"> {item.upvoteCount === 1 ? "vote" : "votes"}</span>
              </span>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/dashboard/feedback?product=${item.product.slug}`}
                  className="flex min-h-11 items-center font-medium wrap-anywhere hover:underline"
                >
                  {item.title}
                </Link>
                <p className="text-sm text-muted wrap-anywhere">{item.product.name}</p>
              </div>
              <FeedbackStatusBadge status={item.status} />
            </li>
          ))}
        </ol>
      ) : (
        <div className="mt-4">
          <EmptyState title="No requests yet">Requests from your feedback boards appear here.</EmptyState>
        </div>
      )}
    </>
  );
}
