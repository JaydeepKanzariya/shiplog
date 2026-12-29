import type { Metadata } from "next";
import { EmptyState } from "@/components/empty-state";
import { LiveSearch } from "@/components/live-search";
import { Timeline } from "@/components/timeline";
import { listPosts } from "@/lib/data/posts";

// ISR: read often, updated now and then. Publishing also refreshes it straight away.
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Changelog",
  description: "The latest updates from every product.",
};

export default async function ChangelogPage() {
  const posts = await listPosts();
  return (
    <>
      <h1 className="text-[39px]">Changelog</h1>
      <p className="mb-8 mt-3 text-xl text-muted">The latest updates from every product.</p>
      <LiveSearch>
        {posts.length ? (
          <Timeline posts={posts} />
        ) : (
          <EmptyState title="No updates yet">Published updates will appear here.</EmptyState>
        )}
      </LiveSearch>
    </>
  );
}
