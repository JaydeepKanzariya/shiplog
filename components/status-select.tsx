"use client";

import { startTransition, useOptimistic, useState } from "react";
import { updateFeedbackStatusAction } from "@/actions/feedback.actions";
import type { FeedbackStatus } from "@/generated/prisma/enums";
import { FEEDBACK_STATUSES, FEEDBACK_STATUS_LABELS } from "@/lib/constants";
import { useAnnounce } from "./announcer";
import { ErrorToast } from "./error-toast";
import { useFocusFallback } from "./use-focus-fallback";

type Props = { feedbackId: string; title: string; status: FeedbackStatus };

/** Saves on change. Never disabled, which would drop keyboard focus; actions run in order, so the last one wins. */
export function StatusSelect({ feedbackId, title, status }: Props) {
  const [shown, setShown] = useOptimistic(status);
  const [error, setError] = useState("");
  const announce = useAnnounce();
  const ref = useFocusFallback<HTMLSelectElement>();

  function handleChange(next: FeedbackStatus) {
    setError("");
    announce("");
    startTransition(async () => {
      setShown(next);
      // A lost connection rejects instead of returning a state.
      const result = await updateFeedbackStatusAction(feedbackId, next).catch(() => null);
      startTransition(() => {
        if (result?.success) announce(result.message);
        else setError(result?.message ?? "The status wasn’t saved. Check your connection.");
      });
    });
  }

  return (
    <>
      <select
        ref={ref}
        aria-label={`Status of ${title}`}
        value={shown}
        onChange={(event) => handleChange(event.target.value as FeedbackStatus)}
        className="min-h-11 rounded-lg border border-border bg-bg px-3 py-2"
      >
        {FEEDBACK_STATUSES.map((value) => (
          <option key={value} value={value}>
            {FEEDBACK_STATUS_LABELS[value]}
          </option>
        ))}
      </select>
      <ErrorToast message={error} />
    </>
  );
}
