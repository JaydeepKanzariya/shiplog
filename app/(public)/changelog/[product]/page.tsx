import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/empty-state";
import { LiveSearch } from "@/components/live-search";
import { Timeline } from "@/components/timeline";
import { listPosts } from "@/lib/data/posts";
import { getProductBySlug, listProducts } from "@/lib/data/products";

export const revalidate = 60;

/** Builds today's products ahead of time. New ones are generated on their first visit. */
export async function generateStaticParams() {
  return (await listProducts()).map(({ slug }) => ({ product: slug }));
}

type Props = PageProps<"/changelog/[product]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug((await params).product);
  return product ? { title: `${product.name} changelog`, description: product.description } : {};
}

export default async function ProductChangelogPage({ params }: Props) {
  const product = await getProductBySlug((await params).product);
  if (!product) notFound();
  const posts = await listPosts({ product: product.slug });

  return (
    <>
      <h1 className="text-[39px]">{product.name}</h1>
      <p className="mt-3 text-xl text-muted wrap-anywhere">{product.description}</p>
      {product.websiteUrl && (
        <a href={product.websiteUrl} className="mt-2 inline-block text-accent underline">
          Visit website
        </a>
      )}
      <div className="mt-8">
        {/* The key clears the search box when switching product. */}
        <LiveSearch key={product.slug} product={product.slug}>
          {posts.length ? (
            <Timeline posts={posts} />
          ) : (
            <EmptyState title="No updates yet">{product.name} hasn’t published anything so far.</EmptyState>
          )}
        </LiveSearch>
      </div>
    </>
  );
}
