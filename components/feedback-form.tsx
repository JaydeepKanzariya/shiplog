"use client";

import { useActionState, useEffect, useRef, useSyncExternalStore } from "react";
import { submitFeedbackAction } from "@/actions/feedback.actions";
import { initialActionState, type ActionState } from "@/lib/action-state";
import { FormField } from "./form-field";
import { SubmitButton } from "./submit-button";

const noSubscription = () => () => {};

export function FeedbackForm({ productId }: { productId: string }) {
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);

  /** A lost connection rejects the call. Caught here, so the error page doesn't replace the form and the typed text. */
  async function safeAction(previous: ActionState, formData: FormData) {
    try {
      return await submitFeedbackAction(previous, formData);
    } catch {
      return {
        success: false,
        message: "Your request wasn’t sent. Check your connection, then try again.",
        values: Object.fromEntries(formData) as Record<string, string>,
      };
    }
  }

  // The server renders the Server Action itself, so the form still works before JavaScript loads.
  const [state, action] = useActionState(hydrated ? safeAction : submitFeedbackAction, initialActionState);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.errors) form.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus();
  }, [state]);

  return (
    <form ref={form} action={action} className="grid gap-4">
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
