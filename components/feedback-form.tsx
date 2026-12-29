"use client";

import { useActionState, useEffect, useRef } from "react";
import { submitFeedbackAction } from "@/actions/feedback.actions";
import { initialActionState } from "@/lib/action-state";
import { FormField } from "./form-field";
import { SubmitButton } from "./submit-button";

export function FeedbackForm({ productId }: { productId: string }) {
  const [state, action] = useActionState(submitFeedbackAction.bind(null, productId), initialActionState);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.errors) form.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus();
  }, [state]);

  return (
    <form ref={form} action={action} className="grid gap-4">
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
