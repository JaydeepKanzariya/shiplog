import { formatDate } from "@/lib/format";
import { PostCard, type PostSummary } from "./post-card";

export function Timeline({ posts }: { posts: PostSummary[] }) {
  return (
    <ol className="grid gap-8">
      {posts.map((post) => (
        <li key={post.id} className="grid gap-3 md:grid-cols-[8rem_1fr] md:gap-8">
          {post.publishedAt && (
            <time
              dateTime={new Date(post.publishedAt).toISOString()}
              className="text-sm text-muted md:sticky md:top-40 md:self-start md:pt-6"
            >
              {formatDate(post.publishedAt)}
            </time>
          )}
          <PostCard post={post} />
        </li>
      ))}
    </ol>
  );
}
