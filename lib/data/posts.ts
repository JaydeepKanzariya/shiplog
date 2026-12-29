import { cache } from "react";
import { db } from "@/lib/db";
import { ConflictError, NotFoundError } from "@/lib/errors";
import { isSlug, slugify, uniqueSlug } from "@/lib/slug";
import type { PostInput, PostPatchInput, PostQuery, PostReplaceInput } from "@/lib/validations";
import type { PostStatus } from "@/generated/prisma/client";

const withProduct = { product: { select: { id: true, name: true, slug: true } } } as const;

/** Prisma passes `contains` to LIKE as is, so % and _ would match anything. */
const escapeLike = (value: string) => value.replace(/[\\%_]/g, "\\$&");

/** Published posts only, unless `status` says otherwise. */
export function listPosts({ product, type, status, q, limit }: PostQuery = {}) {
  return db.post.findMany({
    where: {
      status: status === "all" ? undefined : (status ?? "PUBLISHED"),
      type,
      product: product ? { slug: product } : undefined,
      OR: q
        ? (["title", "summary", "content"] as const).map((field) => ({
            [field]: { contains: escapeLike(q), mode: "insensitive" as const },
          }))
        : undefined,
    },
    include: withProduct,
    orderBy: [{ publishedAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
    take: limit,
  });
}

export function getPostById(id: string) {
  return db.post.findUnique({ where: { id }, include: withProduct });
}

/** Cached per request: a page and its generateMetadata share one query. */
export const getPublishedPost = cache(async (productSlug: string, slug: string) => {
  if (!isSlug(productSlug) || !isSlug(slug)) return null;
  return db.post.findFirst({
    where: { slug, status: "PUBLISHED", product: { slug: productSlug } },
    include: withProduct,
  });
});

export async function createPost(input: PostInput) {
  const product = await db.product.findUnique({ where: { id: input.productId } });
  if (!product) throw new NotFoundError("Product not found");

  const base = slugify(input.title) || "post";
  const similar = await db.post.findMany({
    where: { productId: input.productId, slug: { startsWith: base } },
    select: { slug: true },
  });

  return db.post.create({
    data: {
      ...input,
      slug: uniqueSlug(base, similar.map((p) => p.slug)),
      publishedAt: input.status === "PUBLISHED" ? new Date() : null,
    },
    include: withProduct,
  });
}

/**
 * The slug never changes, so links keep working. `publishedAt` is set on first publish only.
 * With `openedAt`, saves only if the post hasn't changed since then.
 */
export async function updatePost(id: string, input: PostPatchInput, openedAt?: Date) {
  const current = await db.post.findUnique({ where: { id }, select: { publishedAt: true } });
  if (!current) throw new NotFoundError("Post not found");

  const firstPublish = input.status === "PUBLISHED" && !current.publishedAt;
  // The check and the save are one query, so two saves at once can't both pass.
  const { count } = await db.post.updateMany({
    where: { id, updatedAt: openedAt },
    data: { ...input, publishedAt: firstPublish ? new Date() : undefined },
  });
  if (!count) {
    throw new ConflictError("This post changed after you opened it. Copy your text, then reload the page.");
  }
  return db.post.findUniqueOrThrow({ where: { id }, include: withProduct });
}

export function replacePost(id: string, input: PostReplaceInput, openedAt?: Date) {
  return updatePost(id, { ...input, version: input.version ?? null }, openedAt);
}

export function setPostStatus(id: string, status: PostStatus) {
  return updatePost(id, { status });
}

export async function deletePost(id: string) {
  if (!(await getPostById(id))) throw new NotFoundError("Post not found");
  return db.post.delete({ where: { id }, include: withProduct });
}
