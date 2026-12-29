import Link from "next/link";

export function StatCard({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link href={href} className="card grid gap-1 p-5 transition-colors hover:border-accent">
      <span className="text-muted">{label}</span>
      <span className="font-display text-[39px] font-bold leading-none tabular-nums">{value}</span>
    </Link>
  );
}
