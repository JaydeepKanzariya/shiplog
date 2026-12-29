"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function ProductSwitcher({ products }: { products: { name: string; slug: string }[] }) {
  const pathname = usePathname();
  const tabs = [
    { href: "/changelog", label: "All products", active: pathname === "/changelog" },
    ...products.map(({ name, slug }) => {
      const href = `/changelog/${slug}`;
      return { href, label: name, active: pathname === href || pathname.startsWith(`${href}/`) };
    }),
  ];

  return (
    <nav aria-label="Products" className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 [scrollbar-width:none] py-2 sm:px-6">
        {tabs.map(({ href, label, active }) => (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className="flex min-h-11 items-center whitespace-nowrap rounded-lg px-3 text-muted hover:text-text aria-[current=page]:bg-accent-soft aria-[current=page]:font-medium aria-[current=page]:text-accent"
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
