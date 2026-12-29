"use client";

import { startTransition, useOptimistic, useState, useTransition } from "react";
import { togglePublishAction } from "@/actions/post.actions";
import type { PostStatus } from "@/generated/prisma/enums";
import { POST_STATUS_LABELS } from "@/lib/constants";
import { ErrorToast } from "./error-toast";
import { useFocusFallback } from "./use-focus-fallback";

type Props = { postId: string; title: string; status: PostStatus };

/** The switch moves at once. If the action fails, React puts the real status back. */
export function PublishToggle({ postId, title, status }: Props) {
  const [shown, setShown] = useOptimistic(status);
  const [pending, startSaving] = useTransition();
  const [error, setError] = useState("");
  const ref = useFocusFallback<HTMLButtonElement>();
  const published = shown === "PUBLISHED";

  function handleClick() {
    if (pending) return; // a double click would publish, then unpublish
    const next = published ? "DRAFT" : "PUBLISHED";
    setError("");
    startSaving(async () => {
      setShown(next);
      // A lost connection rejects instead of returning a state.
      const result = await togglePublishAction(postId, next).catch(() => null);
      if (!result?.success) {
        startTransition(() => setError(result?.message ?? "That wasn’t saved. Check your connection."));
      }
    });
  }

  return (
    <>
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={published}
        aria-label={`${POST_STATUS_LABELS[shown]}: ${title}`}
        aria-disabled={pending}
        onClick={handleClick}
        className="group flex min-h-11 w-32 cursor-pointer items-center gap-2 rounded-lg aria-disabled:opacity-60"
      >
        <span className="flex h-6 w-11 shrink-0 rounded-full bg-border p-0.5 transition-colors group-aria-checked:bg-success">
          <span className="size-5 rounded-full bg-surface shadow transition-transform group-aria-checked:translate-x-5" />
        </span>
        <span className="text-sm font-medium">{POST_STATUS_LABELS[shown]}</span>
      </button>
      <ErrorToast message={error} />
    </>
  );
}
