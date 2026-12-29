import type { Metadata } from "next";
import { ViewTransition } from "react";
import { EmptyState } from "@/components/empty-state";
import { FeedbackStatusBadge } from "@/components/feedback-status-badge";
import { ScrollToHash } from "@/components/scroll-to-hash";
import { UpvoteButton } from "@/components/upvote-button";
import { getVotedIds, listFeedback } from "@/lib/data/feedback";
import { getProductBySlug } from "@/lib/data/products";
import { formatDate } from "@/lib/format";
import { getVoterId } from "@/lib/voter";

type Props = PageProps<"/feedback/[product]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug((await params).product);
  return product ? { title: `${product.name} feedback`, description: `Vote on what ${product.name} builds next.` } : {};
}

// SSR: reading the voter cookie means this page is built for each visitor, with their own votes marked.
export default async function FeedbackPage({ params }: Props) {
  const [{ product }, voterId] = await Promise.all([params, getVoterId()]);
  const requests = await listFeedback({ product, publicOnly: true });
  const votedIds = await getVotedIds(voterId, requests.map(({ id }) => id));

  if (!requests.length) {
    return <EmptyState title="No requests yet">Be the first to ask for something.</EmptyState>;
  }

  return (
    <ul className="grid gap-4">
      {requests.map((request) => (
        // Cards slide to their new place when a vote changes the order.
        <ViewTransition key={request.id} default="none" update="auto">
          <li id={request.id} className="card flex gap-5 p-5 target:border-accent data-highlight:border-accent">
            <UpvoteButton
              feedbackId={request.id}
              title={request.title}
              count={request.upvoteCount}
              voted={votedIds.has(request.id)}
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <h2 className="text-xl wrap-anywhere">{request.title}</h2>
                <FeedbackStatusBadge status={request.status} />
              </div>
              <p className="mt-2 whitespace-pre-line text-muted wrap-anywhere">{request.description}</p>
              <p className="mt-3 text-sm text-muted wrap-anywhere">
                {request.authorName}, {formatDate(request.createdAt)}
              </p>
            </div>
          </li>
        </ViewTransition>
      ))}
      <ScrollToHash />
    </ul>
  );
}
