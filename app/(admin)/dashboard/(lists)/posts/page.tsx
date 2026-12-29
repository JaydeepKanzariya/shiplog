import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, buttonStyles } from "@/components/button-link";
import { DeleteButton } from "@/components/delete-button";
import { EmptyState } from "@/components/empty-state";
import { ClearLink, FilterForm } from "@/components/filter-form";
import { PostTypeBadge } from "@/components/post-type-badge";
import { PublishToggle } from "@/components/publish-toggle";
import { SelectField } from "@/components/select-field";
import { POST_STATUSES, POST_STATUS_LABELS, POST_TYPES, POST_TYPE_LABELS } from "@/lib/constants";
import { listPosts } from "@/lib/data/posts";
import { listProducts } from "@/lib/data/products";
import { formatDate } from "@/lib/format";
import { postFilterSchema } from "@/lib/validations";

export const metadata: Metadata = { title: "Posts" };

export default async function PostsPage({ searchParams }: PageProps<"/dashboard/posts">) {
  const params = await searchParams;
  const filters = postFilterSchema.parse(params);
  const [posts, products] = await Promise.all([
    listPosts({ ...filters, status: filters.status ?? "all" }),
    listProducts(),
  ]);
  const filtered = Object.values(filters).some(Boolean);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 id="page-heading" tabIndex={-1} className="text-[31px]">
          Posts
        </h1>
        <ButtonLink href="/dashboard/posts/new">New post</ButtonLink>
      </div>

      {params.saved && (
        <p role="status" className="mt-4 text-success">
          Post saved
        </p>
      )}

      {/* A GET form, so it works without JavaScript. The key resets the fields when the URL changes. */}
      <FilterForm key={JSON.stringify(filters)} action="/dashboard/posts" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-4">
          <label htmlFor="q" className="mb-1.5 block font-medium">
            Search
          </label>
          <input
            id="q"
            name="q"
            type="search"
            maxLength={100}
            defaultValue={filters.q ?? ""}
            className="min-h-11 w-full rounded-lg border border-border bg-bg px-3 py-2"
          />
        </div>
        <SelectField
          name="product"
          label="Product"
          placeholder="All products"
          defaultValue={filters.product}
          options={products.map(({ slug, name }) => ({ value: slug, label: name }))}
        />
        <SelectField
          name="status"
          label="Status"
          placeholder="All statuses"
          defaultValue={filters.status}
          options={POST_STATUSES.map((value) => ({ value, label: POST_STATUS_LABELS[value] }))}
        />
        <SelectField
          name="type"
          label="Type"
          placeholder="All types"
          defaultValue={filters.type}
          options={POST_TYPES.map((value) => ({ value, label: POST_TYPE_LABELS[value] }))}
        />
        <div className="flex items-end gap-3">
          <button type="submit" className={`${buttonStyles.secondary} cursor-pointer`}>
            Filter
          </button>
          {filtered && (
            <ClearLink href="/dashboard/posts" />
          )}
        </div>
      </FilterForm>

      <p role="status" className="mt-6 text-muted">
        {posts.length} {posts.length === 1 ? "post" : "posts"}
      </p>

      {posts.length ? (
        <ul className="card mt-3 divide-y divide-border">
          {posts.map((post) => (
            <li key={post.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 p-4">
              <div className="min-w-0 flex-1 basis-60">
                <h2 className="text-xl wrap-anywhere">
                  <Link href={`/dashboard/posts/${post.id}/edit`} className="flex min-h-11 items-center hover:underline">
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                  <PostTypeBadge type={post.type} />
                  <span className="min-w-0 wrap-anywhere">{post.product.name}</span>
                  {post.version && <span className="min-w-0 font-mono wrap-anywhere">{post.version}</span>}
                  <span>
                    {post.status === "PUBLISHED" && post.publishedAt
                      ? `Published ${formatDate(post.publishedAt)}`
                      : `Edited ${formatDate(post.updatedAt)}`}
                  </span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <PublishToggle postId={post.id} title={post.title} status={post.status} />
                <Link
                  href={`/dashboard/posts/${post.id}/edit`}
                  aria-label={`Edit ${post.title}`}
                  className={buttonStyles.secondary}
                >
                  Edit
                </Link>
                <DeleteButton postId={post.id} title={post.title} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-3">
          <EmptyState title={filtered ? "No posts match" : "No posts yet"}>
            {filtered ? "Try another search, or clear the filters." : "Write your first update with New post."}
          </EmptyState>
        </div>
      )}
    </>
  );
}
