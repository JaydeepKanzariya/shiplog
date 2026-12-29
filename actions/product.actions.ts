"use server";

import { actionError } from "@/lib/action-error";
import type { ActionState } from "@/lib/action-state";
import { createProduct } from "@/lib/data/products";
import { revalidateProductPaths } from "@/lib/revalidate";
import { productSchema } from "@/lib/validations";

export async function createProductAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const product = await createProduct(productSchema.parse(Object.fromEntries(formData)));
    revalidateProductPaths();
    return { success: true, message: `${product.name} added` };
  } catch (error) {
    return actionError(error, formData);
  }
}
