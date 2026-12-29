"use client";

import { startTransition, useId, useRef, useState, useTransition } from "react";
import { deletePostAction } from "@/actions/post.actions";
import { buttonStyles } from "./button-link";
import { ErrorToast } from "./error-toast";
import { useFocusFallback } from "./use-focus-fallback";

/** Asks first, in a native dialog, which handles focus and the Escape key itself. */
export function DeleteButton({ postId, title }: { postId: string; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const wrapper = useFocusFallback<HTMLSpanElement>();
  const [pending, startDeleting] = useTransition();
  const [error, setError] = useState("");
  const headingId = useId();

  function confirm() {
    if (pending) return;
    setError("");
    startDeleting(async () => {
      // A lost connection rejects instead of returning a state.
      const result = await deletePostAction(postId).catch(() => null);
      if (result?.success) return; // the row, and this dialog, are removed
      dialog.current?.close();
      startTransition(() => setError(result?.message ?? "The post wasn’t deleted. Check your connection."));
    });
  }

  return (
    <span ref={wrapper}>
      <button
        type="button"
        onClick={() => {
          setError("");
          dialog.current?.showModal();
        }}
        aria-label={`Delete ${title}`}
        className={`${buttonStyles.secondary} cursor-pointer text-danger`}
      >
        Delete
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={headingId}
        className="card m-auto w-[min(26rem,calc(100%-2rem))] p-6 text-text shadow-xl backdrop:bg-black/60"
      >
        <h2 id={headingId} className="text-[25px]">
          Delete this post?
        </h2>
        <p className="mt-3 text-muted wrap-anywhere">“{title}” will be removed for good.</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => dialog.current?.close()} className={`${buttonStyles.secondary} cursor-pointer`}>
            Cancel
          </button>
          <button
            type="button"
            onClick={confirm}
            aria-disabled={pending}
            className={`${buttonStyles.secondary} cursor-pointer border-danger bg-danger-soft text-danger aria-disabled:opacity-60`}
          >
            {pending ? "Deleting…" : "Delete post"}
          </button>
        </div>
      </dialog>
      <ErrorToast message={error} />
    </span>
  );
}
