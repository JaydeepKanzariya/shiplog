import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { EmptyState } from "@/components/empty-state";
import { listProducts } from "@/lib/data/products";

export const revalidate = 60;

export const metadata: Metadata = { title: "Feedback" };

/** Each product has its own board, so this opens the first one. The product tabs switch between them. */
export default async function FeedbackIndexPage() {
  const [first] = await listProducts();
  if (first) redirect(`/feedback/${first.slug}`);
  return <EmptyState title="No feedback boards yet">Each product gets a board when it’s added.</EmptyState>;
}
