"use client";

import type { PointerEvent } from "react";
import type { PostType } from "@/generated/prisma/enums";
import { PostTypeBadge } from "./post-type-badge";

const REST = { x: 7, y: -18 };
const MAX_TILT = 8;

// Sample content, so the home page stays fully static.
const RELEASES: { type: PostType; version: string; title: string; summary: string }[] = [
  { type: "FEATURE", version: "v2.3.0", title: "Dark mode is here", summary: "Every screen now follows your system theme." },
  { type: "IMPROVEMENT", version: "v2.2.0", title: "Faster exports", summary: "Large reports download in seconds." },
  { type: "FIX", version: "v2.1.4", title: "Time zones corrected", summary: "Charts match your local time." },
];

export function ReleaseStack() {
  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stage = event.currentTarget;
    const box = stage.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 2 - 1;
    const y = ((event.clientY - box.top) / box.height) * 2 - 1;
    stage.style.setProperty("--ry", `${REST.y + x * MAX_TILT}deg`);
    stage.style.setProperty("--rx", `${REST.x - y * MAX_TILT}deg`);
  }

  function reset(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.removeProperty("--ry");
    event.currentTarget.style.removeProperty("--rx");
  }

  return (
    <div className="release-stage" onPointerMove={tilt} onPointerLeave={reset}>
      <div className="release-stack">
        {RELEASES.map((release, index) => (
          <div
            key={release.version}
            className={`rounded-3xl border border-border p-6 text-text shadow-[0_30px_60px_-20px_rgb(4_10_60/0.55)] dark:border-white/14 ${
              index === 0 ? "bg-surface" : "bg-surface-2"
            }`}
          >
            <div className="flex items-center justify-between text-sm text-muted">
              <PostTypeBadge type={release.type} />
              <span className="font-mono">{release.version}</span>
            </div>
            <p className="mt-3 font-display text-[25px] font-semibold leading-tight tracking-tight">{release.title}</p>
            <p className="mt-1 text-muted">{release.summary}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
