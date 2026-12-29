"use client";

import { submitFeedbackAction } from "@/actions/feedback.actions";
import { FormField } from "./form-field";
import { SubmitButton } from "./submit-button";
import { useSafeAction } from "./use-safe-action";

export function FeedbackForm({ productId }: { productId: string }) {
  const { state, action, formRef } = useSafeAction(
    submitFeedbackAction,
    "Your request wasn’t sent. Check your connection, then try again.",
  );

  return (
    <form ref={formRef} action={action} className="grid gap-4">
      <input type="hidden" name="productId" value={productId} />
      <FormField name="title" label="What do you need?" state={state} maxLength={120} placeholder="Slack notifications" />
      <FormField name="description" label="How would it help?" state={state} maxLength={2000} rows={4} />
      <FormField name="authorName" label="Your name" state={state} maxLength={60} autoComplete="name" />
      <SubmitButton pendingLabel="Sending…">Send request</SubmitButton>
      <p role="status" className={`min-h-6 ${state.success ? "text-success" : "text-danger"}`}>
        {state.message}
      </p>
    </form>
  );
}
