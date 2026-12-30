"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";

/** Runs the real widget, loaded by the same script tag a customer pastes. */
export function WidgetPreview({ product }: { product: string }) {
  const container = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const node = container.current;
    if (!node || !resolvedTheme) return;

    const script = document.createElement("script");
    script.src = "/widget.js";
    script.dataset.product = product;
    // The site's theme can differ from the device's, so "auto" is not enough.
    script.dataset.theme = resolvedTheme;
    node.append(script);

    // Removes the script and the widget it added, ready for a new theme.
    return () => node.replaceChildren();
  }, [product, resolvedTheme]);

  // The height is reserved so the page doesn't jump when the updates arrive.
  return <div ref={container} className="flex min-h-[39rem] justify-center lg:justify-end" />;
}
