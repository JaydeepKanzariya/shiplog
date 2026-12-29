import type { Metadata } from "next";
import { ButtonLink } from "@/components/button-link";
import { EmptyState } from "@/components/empty-state";
import { PostForm } from "@/components/post-form";
import { listProducts } from "@/lib/data/products";

export const metadata: Metadata = { title: "New post" };

export default async function NewPostPage() {
  const products = await listProducts();

  return (
    <>
      <h1 className="mb-6 text-[31px]">New post</h1>
      {products.length ? (
        <PostForm products={products.map(({ id, name }) => ({ id, name }))} />
      ) : (
        <EmptyState title="No products yet">
          <p className="mb-4">A post belongs to a product, so create one first.</p>
          <ButtonLink href="/dashboard/products">Add a product</ButtonLink>
        </EmptyState>
      )}
    </>
  );
}
