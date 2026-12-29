import { created, ok, route } from "@/lib/api-response";
import { createProduct, listProducts } from "@/lib/data/products";
import { revalidateProductPaths } from "@/lib/revalidate";
import { productSchema } from "@/lib/validations";

export const GET = route(async () => ok(await listProducts()));

export const POST = route(async (request) => {
  const product = await createProduct(productSchema.parse(await request.json()));
  revalidateProductPaths();
  return created(product, "Product created");
});
