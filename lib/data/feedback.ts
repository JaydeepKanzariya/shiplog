import { db } from "@/lib/db";
import { NotFoundError } from "@/lib/errors";
import type { FeedbackInput, FeedbackQuery } from "@/lib/validations";
import type { FeedbackStatus } from "@/generated/prisma/client";

const withProduct = { product: { select: { id: true, name: true, slug: true } } } as const;

export function listFeedback({
  product,
  status,
  publicOnly = false,
}: FeedbackQuery & { publicOnly?: boolean } = {}) {
  return db.feedback.findMany({
    where: {
      product: product ? { slug: product } : undefined,
      status: status ?? (publicOnly ? { not: "CLOSED" } : undefined),
    },
    include: withProduct,
    orderBy: [{ upvoteCount: "desc" }, { createdAt: "desc" }],
  });
}

async function requireFeedback(id: string) {
  const feedback = await db.feedback.findUnique({ where: { id }, include: withProduct });
  if (!feedback) throw new NotFoundError("Feedback not found");
  return feedback;
}

export async function createFeedback(input: FeedbackInput) {
  const product = await db.product.findUnique({ where: { id: input.productId } });
  if (!product) throw new NotFoundError("Product not found");
  return db.feedback.create({ data: input, include: withProduct });
}

export async function updateFeedbackStatus(id: string, status: FeedbackStatus) {
  await requireFeedback(id);
  return db.feedback.update({ where: { id }, data: { status }, include: withProduct });
}

export async function deleteFeedback(id: string) {
  await requireFeedback(id);
  return db.feedback.delete({ where: { id }, include: withProduct });
}

/** Adds the vote, or removes it if this visitor already voted. */
export async function toggleUpvote(feedbackId: string, voterId: string) {
  await requireFeedback(feedbackId);

  return db.$transaction(async (tx) => {
    const removed = await tx.upvote.deleteMany({ where: { feedbackId, voterId } });
    // skipDuplicates keeps the count right if two clicks arrive together.
    const added = removed.count
      ? { count: 0 }
      : await tx.upvote.createMany({ data: { feedbackId, voterId }, skipDuplicates: true });

    const feedback = await tx.feedback.update({
      where: { id: feedbackId },
      data: { upvoteCount: { increment: added.count - removed.count } },
      include: withProduct,
    });
    return { feedback, voted: removed.count === 0 };
  });
}

/** Which of these requests the visitor has voted for. */
export async function getVotedIds(voterId: string | null, feedbackIds: string[]) {
  if (!voterId) return new Set<string>();
  const votes = await db.upvote.findMany({
    where: { voterId, feedbackId: { in: feedbackIds } },
    select: { feedbackId: true },
  });
  return new Set(votes.map((v) => v.feedbackId));
}
