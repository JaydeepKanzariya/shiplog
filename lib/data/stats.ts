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
