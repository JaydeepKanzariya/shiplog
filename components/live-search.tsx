"use client";

import { useEffect, useState, type ReactNode } from "react";
import { EmptyState } from "./empty-state";
import type { PostSummary } from "./post-card";
import { Timeline } from "./timeline";

const DEBOUNCE_MS = 250;

type Result = { query: string; posts: PostSummary[]; failed: boolean };

/**
 * Client-side rendering: results change on every keystroke, so the browser fetches them.
 * `children` is the server-rendered list, shown until there are results.
 */
export function LiveSearch({ product, children }: { product?: string; children: ReactNode }) {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const query = input.trim();

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q: query, product: product ?? "" });
        const response = await fetch(`/api/v1/posts?${params}`, { signal: controller.signal });
        const body = await response.json();
        setResult({ query, posts: body.success ? body.data : [], failed: !body.success });
      } catch {
        if (!controller.signal.aborted) setResult({ query, posts: [], failed: true });
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, product]);

  function handleChange(value: string) {
    setInput(value);
    if (!value.trim()) setResult(null);
  }

  const loading = query !== "" && result?.query !== query;

  let status = "";
  if (loading) status = "Searching…";
  else if (result && !result.failed) {
    status = `${result.posts.length} ${result.posts.length === 1 ? "update" : "updates"} found`;
  }

  return (
    <>
      <div className="mb-10">
        <label htmlFor="search" className="mb-2 block font-medium">
          Search updates
        </label>
        <input
          id="search"
          type="search"
          value={input}
          onChange={(event) => handleChange(event.target.value)}
          maxLength={100}
          placeholder="Try “dark mode”"
          autoComplete="off"
          className="min-h-12 w-full rounded-lg border border-border bg-surface px-4 placeholder:text-muted"
        />
        <p role="status" className="mt-2 min-h-6 text-sm text-muted">
          {status}
        </p>
      </div>
      {/* The previous list stays, dimmed, until new results arrive. */}
      <div aria-busy={loading} className={`transition-opacity ${loading ? "opacity-60" : ""}`}>
        {!result ? (
          children
        ) : result.failed ? (
          <EmptyState title="Search isn’t working">Check your connection, then try again.</EmptyState>
        ) : result.posts.length === 0 ? (
          <EmptyState title={`No updates match “${result.query}”`}>Try a shorter or different word.</EmptyState>
        ) : (
          <Timeline posts={result.posts} />
        )}
      </div>
    </>
  );
}
