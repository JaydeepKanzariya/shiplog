"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import { buttonStyles } from "@/components/button-link";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <main className="m-auto grid justify-items-center gap-4 px-4 py-20 text-center">
      <h1 className="text-[39px]">This page didn’t load</h1>
      <p className="max-w-prose text-muted">Something failed on our side. Try again in a moment.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={retry} className={`${buttonStyles.primary} cursor-pointer`}>
          Try again
        </button>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className={buttonStyles.secondary}>
          Go to the home page
        </a>
      </div>
    </main>
  );
}
