"use client";

import { useEffect } from "react";

/**
 * Next.js looks for the #target while loading.tsx is still showing, and gives up. Render this next to the loaded
 * list to scroll there. `:target` doesn't follow client navigation either, so the card is marked for the highlight.
 */
export function ScrollToHash() {
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (!target) return;
    target.dataset.highlight = "";
    target.scrollIntoView();
    return () => {
      delete target.dataset.highlight;
    };
  }, []);

  return null;
}
