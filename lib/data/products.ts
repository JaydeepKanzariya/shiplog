import { db } from "@/lib/db";
import { RESERVED_PRODUCT_SLUGS } from "@/lib/constants";
import { ConflictError, ValidationError } from "@/lib/errors";
import { slugify } from "@/lib/slug";
import type { ProductInput } from "@/lib/validations";

export function listProducts() {
  return db.product.findMany({ orderBy: { name: "asc" } });
}

export function getProductBySlug(slug: string) {
  return db.product.findUnique({ where: { slug } });
}

export async function createProduct(input: ProductInput) {
  const slug = slugify(input.name);
  if (!slug) throw new ValidationError("Name must contain letters or numbers");
  if (RESERVED_PRODUCT_SLUGS.includes(slug)) {
    throw new ValidationError(`"${input.name}" is reserved, choose another name`);
  }
  if (await getProductBySlug(slug)) throw new ConflictError("A product with this name already exists");

  return db.product.create({ data: { ...input, slug } });
}
