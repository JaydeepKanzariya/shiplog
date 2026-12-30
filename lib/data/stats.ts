import { FEEDBACK_STATUSES, FEEDBACK_STATUS_LABELS } from "@/lib/constants";
import { db } from "@/lib/db";

export async function getDashboardStats() {
  const [products, posts, drafts, openFeedback, topFeedback] = await Promise.all([
    db.product.count(),
    db.post.count(),
    db.post.count({ where: { status: "DRAFT" } }),
    db.feedback.count({ where: { status: "OPEN" } }),
    db.feedback.findMany({
      where: { status: { not: "CLOSED" } },
      orderBy: { upvoteCount: "desc" },
      take: 5,
      include: { product: { select: { name: true, slug: true } } },
    }),
  ]);
  return { products, posts, drafts, openFeedback, topFeedback };
}

const CHART_PRODUCTS = 5;

export async function getDashboardCharts() {
  const [statusCounts, productVotes, names] = await Promise.all([
    db.feedback.groupBy({ by: ["status"], _count: { _all: true } }),
    db.feedback.groupBy({
      by: ["productId"],
      _sum: { upvoteCount: true },
      orderBy: { _sum: { upvoteCount: "desc" } },
      take: CHART_PRODUCTS,
    }),
    db.product.findMany({ select: { id: true, name: true, slug: true } }),
  ]);
  return {
    requestsByStatus: FEEDBACK_STATUSES.map((status) => ({
      status,
      label: FEEDBACK_STATUS_LABELS[status],
      value: statusCounts.find((row) => row.status === status)?._count._all ?? 0,
    })),
    // Every grouped id has a product: requests are deleted with their product.
    votesByProduct: productVotes.flatMap((row) => {
      const product = names.find(({ id }) => id === row.productId);
      return product ? [{ slug: product.slug, label: product.name, value: row._sum.upvoteCount ?? 0 }] : [];
    }),
  };
}
