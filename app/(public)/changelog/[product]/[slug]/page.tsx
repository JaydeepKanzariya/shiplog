import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { PostTypeBadge } from "@/components/post-type-badge";
import { getPublishedPost, listPosts } from "@/lib/data/posts";
import { formatDate } from "@/lib/format";

// SSG + ISR: published posts are built ahead of time, new ones on their first visit.
export const revalidate = 60;

export async function generateStaticParams() {
  return (await listPosts()).map((post) => ({ product: post.product.slug, slug: post.slug }));
}

type Props = PageProps<"/changelog/[product]/[slug]">;

async function loadPost({ params }: Props) {
  const { product, slug } = await params;
  return getPublishedPost(product, slug);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const post = await loadPost(props);
  return post ? { title: post.title, description: post.summary } : { title: "Update not found" };
}

export default async function PostPage(props: Props) {
  const post = await loadPost(props);
  if (!post) notFound();

  return (
    <article className="mx-auto max-w-[70ch] wrap-anywhere">
      <Link href={`/changelog/${post.product.slug}`} className="text-accent hover:underline">
        All {post.product.name} updates
      </Link>
      <div className="mt-8 flex flex-wrap items-center gap-3 text-muted">
        <PostTypeBadge type={post.type} />
        {post.version && <span className="font-mono text-sm">{post.version}</span>}
        {post.publishedAt && (
          <time dateTime={post.publishedAt.toISOString()} className="text-sm">
            {formatDate(post.publishedAt)}
          </time>
        )}
      </div>
      <h1 className="mt-4 text-[clamp(2.25rem,5vw,3.25rem)]">
        <ViewTransition name={`post-${post.id}`}>
          <span className="inline-block">{post.title}</span>
        </ViewTransition>
      </h1>
      <p className="mt-4 text-xl text-muted">{post.summary}</p>
      <div className="mt-8 grid gap-5 border-t border-border pt-8">
        {post.content.split(/\r?\n\s*\n/).map((paragraph, index) => (
          <p key={index} className="whitespace-pre-line">
            {paragraph}
          </p>
        ))}
      </div>
    </article>
  );
}
