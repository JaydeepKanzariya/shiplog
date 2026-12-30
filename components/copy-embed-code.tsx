"use client";

import { useEffect, useRef, useState } from "react";
import { buttonStyles } from "./button-link";

type Props = { code: string; productName: string };

export function CopyEmbedCode({ code, productName }: Props) {
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function handleClick() {
    clearTimeout(timer.current);
    setMessage("");
    try {
      // `navigator.clipboard` is missing without HTTPS, so this can throw as well as reject.
      await navigator.clipboard.writeText(code);
      setMessage("Copied");
      clearTimeout(timer.current); // a second click may have finished first
      timer.current = setTimeout(() => setMessage(""), 2000);
    } catch {
      setMessage("Couldn’t copy. Select the code and copy it yourself.");
    }
  }

  return (
    <div className="mt-3">
      <pre tabIndex={0} className="overflow-x-auto rounded-lg border border-border bg-surface-2 p-3 text-sm">
        <code className="font-mono">{code}</code>
      </pre>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button
          type="button"
          aria-label={`Copy code for ${productName}`}
          onClick={handleClick}
          className={`${buttonStyles.secondary} cursor-pointer`}
        >
          Copy code
        </button>
        <p role="status" className="text-sm text-muted">
          {message}
        </p>
      </div>
    </div>
  );
}
