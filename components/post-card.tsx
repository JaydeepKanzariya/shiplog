import Link from "next/link";
import { ViewTransition } from "react";
import type { PostType } from "@/generated/prisma/enums";
import { PostTypeBadge } from "./post-type-badge";

/** Dates are strings when a post comes from the API rather than the database. */
export type PostSummary = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  type: PostType;
  version: string | null;
  publishedAt: Date | string | null;
  product: { name: string; slug: string };
};

export function PostCard({ post }: { post: PostSummary }) {
  return (
    <article className="card card-lift relative p-6 wrap-anywhere">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
        <PostTypeBadge type={post.type} />
        <span>{post.product.name}</span>
        {post.version && <span className="ml-auto font-mono">{post.version}</span>}
      </div>
      <h2 className="mt-4 text-[25px]">
        <Link href={`/changelog/${post.product.slug}/${post.slug}`} className="after:absolute after:inset-0">
          <ViewTransition name={`post-${post.id}`}>
            <span className="inline-block">{post.title}</span>
          </ViewTransition>
        </Link>
      </h2>
      <p className="mt-2 text-muted">{post.summary}</p>
    </article>
  );
}
