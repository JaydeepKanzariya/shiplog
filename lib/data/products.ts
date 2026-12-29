import { cache } from "react";
import { db } from "@/lib/db";
import { RESERVED_PRODUCT_SLUGS } from "@/lib/constants";
import { ConflictError, ValidationError } from "@/lib/errors";
import { isSlug, slugify } from "@/lib/slug";
import type { ProductInput } from "@/lib/validations";

export function listProducts() {
  return db.product.findMany({ orderBy: { name: "asc" } });
}

/** Cached per request: a page and its generateMetadata share one query. */
export const getProductBySlug = cache(async (slug: string) =>
  isSlug(slug) ? db.product.findUnique({ where: { slug } }) : null,
);

export async function createProduct(input: ProductInput) {
  const slug = slugify(input.name);
  if (!slug) throw new ValidationError("Name must contain letters or numbers");
  if (RESERVED_PRODUCT_SLUGS.includes(slug)) {
    throw new ValidationError(`"${input.name}" is reserved, choose another name`);
  }
  // The slug alone is not enough: "Pulse Analytics" may already exist under the shorter slug "pulse".
  const key = (name: string) => name.replace(/\s+/g, " ").toLowerCase();
  const taken = (await listProducts()).some((p) => p.slug === slug || key(p.name) === key(input.name));
  if (taken) throw new ConflictError("A product with this name already exists");

  return db.product.create({ data: { ...input, slug } });
}
