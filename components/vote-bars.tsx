import Link from "next/link";

type Props = { items: { slug: string; label: string; value: number }[] };

export function VoteBars({ items }: Props) {
  const max = Math.max(1, ...items.map(({ value }) => value));

  return (
    <section className="card min-w-0 p-5">
      <h2 className="text-xl">Votes by product</h2>
      <ul className="mt-4 grid gap-1">
        {items.map(({ slug, label, value }) => (
          <li key={slug}>
            <Link
              href={`/dashboard/feedback?product=${slug}`}
              className="group block rounded-lg px-3 py-2 transition-colors hover:bg-surface-2"
            >
              <span className="flex justify-between gap-3">
                <span className="min-w-0 wrap-anywhere">{label}</span>
                <span className="font-semibold tabular-nums">
                  {value}
                  <span className="sr-only"> {value === 1 ? "vote" : "votes"}</span>
                </span>
              </span>
              <span aria-hidden="true" className="mt-2 block h-3 overflow-hidden rounded-full bg-surface-2 group-hover:bg-border">
                <span className="vote-bar block h-full rounded-full" style={{ width: `${(value / max) * 100}%` }} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
