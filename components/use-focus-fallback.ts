import { useLayoutEffect, useRef } from "react";

/**
 * Deleting a row, or changing it so a filter hides it, removes the focused control.
 * Focus then moves to the page heading instead of being lost.
 */
export function useFocusFallback<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    return () => {
      if (!element?.contains(document.activeElement)) return;
      // After the row has left the page, which also closes any dialog inside it.
      queueMicrotask(() => {
        if (!element.isConnected) document.getElementById("page-heading")?.focus();
      });
    };
  }, []);

  return ref;
}
