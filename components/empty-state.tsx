import type { ReactNode } from "react";

type Props = { title: string; children?: ReactNode; /** `h1` when this is the whole page. */ heading?: "p" | "h1" };

export function EmptyState({ title, children, heading: Heading = "p" }: Props) {
  return (
    <div className="card grid justify-items-center gap-3 border-dashed px-6 py-14 text-center wrap-anywhere">
      <Heading className="font-display text-xl font-semibold">{title}</Heading>
      {children && <div className="max-w-prose text-muted">{children}</div>}
    </div>
  );
}
