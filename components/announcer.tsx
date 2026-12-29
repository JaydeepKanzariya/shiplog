"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

const AnnounceContext = createContext<(message: string) => void>(() => {});

export const useAnnounce = () => useContext(AnnounceContext);

/** Shows what just happened. It sits above the list, so it survives the row that reported it. */
export function Announcer({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState("");

  return (
    <AnnounceContext value={setMessage}>
      <p role="status" className="min-h-6 text-success wrap-anywhere">
        {message}
      </p>
      {children}
    </AnnounceContext>
  );
}
