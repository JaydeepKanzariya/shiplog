"use client";

import Link from "next/link";
import { useState } from "react";
import type { FeedbackStatus } from "@/generated/prisma/enums";

type Props = { items: { status: FeedbackStatus; label: string; value: number }[] };

const COLORS: Record<FeedbackStatus, string> = {
  OPEN: "var(--chart-open)",
  PLANNED: "var(--chart-planned)",
  IN_PROGRESS: "var(--chart-progress)",
  SHIPPED: "var(--chart-shipped)",
  CLOSED: "var(--chart-closed)",
};

const listHref = (status: FeedbackStatus) => `/dashboard/feedback?status=${status}`;

/** A ring of requests by status. Pointing at a slice or its row shows that status in the middle; clicking opens its list. */
export function StatusDonut({ items }: Props) {
  const [active, setActive] = useState<FeedbackStatus | null>(null);
  const total = items.reduce((sum, { value }) => sum + value, 0);
  const shown = items.find(({ status }) => status === active);
  const visible = items.filter(({ value }) => value > 0);
  const gap = visible.length > 1 ? 0.8 : 0;

  const highlight = (status: FeedbackStatus) => ({
    onPointerEnter: () => setActive(status),
    onPointerLeave: () => setActive(null),
    onFocus: () => setActive(status),
    onBlur: () => setActive(null),
  });

  return (
    <section className="card min-w-0 p-5">
      <h2 className="text-xl">Requests by status</h2>
      <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row">
        <div className="relative size-44 shrink-0">
          {/* The ring's circumference is 100, so each slice's length is its percentage. */}
          <svg viewBox="0 0 42 42" aria-hidden="true" className="chart-spin size-full -rotate-90">
            {visible.map(({ status, value }, index) => {
              const length = (value / total) * 100;
              const start = visible.slice(0, index).reduce((sum, item) => sum + (item.value / total) * 100, 0);
              return (
                // Mouse and touch only: the drawing is hidden from screen readers, and the rows are the keyboard links.
                <Link
                  key={status}
                  href={listHref(status)}
                  tabIndex={-1}
                  // Without this a click draws the focus outline as a square around the ring.
                  className="outline-none [-webkit-tap-highlight-color:transparent]"
                  {...highlight(status)}
                >
                  <circle
                    cx="21"
                    cy="21"
                    r="15.915"
                    fill="none"
                    stroke={COLORS[status]}
                    strokeWidth={active === status ? 8 : 6}
                    strokeDasharray={`${length - gap} ${100 - length + gap}`}
                    strokeDashoffset={-start}
                    opacity={active && active !== status ? 0.3 : 1}
                    className="cursor-pointer transition-all duration-250"
                  />
                </Link>
              );
            })}
          </svg>
          <p className="pointer-events-none absolute inset-0 grid place-content-center text-center">
            <span className="font-display text-[31px] font-bold leading-none tabular-nums">{shown?.value ?? total}</span>
            <span className="text-sm text-muted">{shown?.label ?? "requests"}</span>
          </p>
        </div>
        <ul className="w-full min-w-0">
          {items.map(({ status, label, value }) => (
            <li key={status}>
              <Link
                href={listHref(status)}
                className="flex min-h-11 items-center gap-3 rounded-lg px-3 transition-colors hover:bg-surface-2"
                {...highlight(status)}
              >
                <span aria-hidden="true" className="size-3 shrink-0 rounded-full" style={{ background: COLORS[status] }} />
                <span className="mr-auto">{label}</span>
                <span className="font-semibold tabular-nums">{value}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
