import { revalidatePath } from "next/cache";

export function revalidatePostPaths(post: { slug: string; product: { slug: string } }) {
  revalidatePath("/changelog");
  revalidatePath(`/changelog/${post.product.slug}`);
  revalidatePath(`/changelog/${post.product.slug}/${post.slug}`);
}

export function revalidateFeedbackPaths(feedback: { product: { slug: string } }) {
  // A route pattern needs its file path, including the route group.
  revalidatePath("/(public)/roadmap/[[...status]]", "page");
  revalidatePath(`/feedback/${feedback.product.slug}`);
}

export function revalidateProductPaths() {
  // The public navbar lists products, so every public page needs refreshing.
  revalidatePath("/(public)", "layout");
  revalidatePath("/dashboard/products");
}
