"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/posts", label: "Posts" },
  { href: "/dashboard/feedback", label: "Feedback" },
  { href: "/dashboard/products", label: "Products" },
];

/** A sidebar on wide screens, a row of tabs on phones. A client component only to know which page is open. */
export function DashboardNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto p-1 [scrollbar-width:none] md:sticky md:top-24 md:flex-col">
      {LINKS.map(({ href, label }) => {
        const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className="flex min-h-11 items-center whitespace-nowrap rounded-lg px-3 text-muted hover:bg-surface-2 hover:text-text aria-[current=page]:bg-accent-soft aria-[current=page]:font-medium aria-[current=page]:text-accent"
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
