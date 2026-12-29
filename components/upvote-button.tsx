"use client";

import { startTransition, useOptimistic, useState } from "react";
import { toggleUpvoteAction } from "@/actions/feedback.actions";

type Props = { feedbackId: string; title: string; count: number; voted: boolean };

/** The count changes at once. If the action fails, React puts the real one back. */
export function UpvoteButton({ feedbackId, title, count, voted }: Props) {
  const [vote, flipVote] = useOptimistic({ count, voted }, (current) => ({
    count: current.count + (current.voted ? -1 : 1),
    voted: !current.voted,
  }));
  const [clicked, setClicked] = useState(false);
  const [error, setError] = useState("");

  function handleClick() {
    setClicked(true);
    setError("");
    startTransition(async () => {
      flipVote(undefined);
      // A lost connection rejects instead of returning a state.
      const result = await toggleUpvoteAction(feedbackId).catch(() => null);
      if (!result?.success) {
        startTransition(() => setError(result?.message ?? "Your vote wasn’t saved. Check your connection."));
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={vote.voted}
        aria-label={`Upvote ${title}, ${vote.count} ${vote.count === 1 ? "vote" : "votes"}`}
        className="grid min-h-16 w-14 shrink-0 cursor-pointer content-center justify-items-center gap-1 rounded-lg border border-border bg-surface transition-colors hover:border-signal aria-pressed:border-signal aria-pressed:bg-signal-soft aria-pressed:text-signal"
      >
        <svg width="14" height="9" viewBox="0 0 14 9" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="m1.5 7.5 5.5-6 5.5 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {/* The new key replays the animation, but not on the first render. */}
        <span key={vote.count} className={`font-semibold leading-none tabular-nums ${clicked ? "vote-pop" : ""}`}>
          {vote.count}
        </span>
      </button>
      {error && (
        <p role="alert" className="card fixed inset-x-4 bottom-4 z-30 mx-auto max-w-sm p-4 text-danger shadow-xl">
          {error}
        </p>
      )}
    </>
  );
}
