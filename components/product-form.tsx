"use client";

import { createProductAction } from "@/actions/product.actions";
import { FormField } from "./form-field";
import { SubmitButton } from "./submit-button";
import { useSafeAction } from "./use-safe-action";

export function ProductForm() {
  const { state, action, formRef } = useSafeAction(
    createProductAction,
    "The product wasn’t saved. Check your connection, then try again.",
  );

  return (
    <form ref={formRef} action={action} className="grid gap-4">
      <FormField name="name" label="Name" state={state} maxLength={60} autoComplete="off" />
      <FormField name="description" label="Description" state={state} maxLength={300} rows={3} />
      <FormField
        name="websiteUrl"
        label="Website (optional)"
        type="url"
        required={false}
        state={state}
        maxLength={200}
        placeholder="https://example.com"
      />
      <SubmitButton pendingLabel="Adding…">Add product</SubmitButton>
      <p role="status" className={`min-h-6 wrap-anywhere ${state.success ? "text-success" : "text-danger"}`}>
        {state.message}
      </p>
    </form>
  );
}
