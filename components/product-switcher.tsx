"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { parseRoadmapSegments, roadmapPath } from "@/lib/roadmap";

type Product = { name: string; slug: string };

/** The tabs stay in the section you are in: changelog, roadmap or feedback. */
function getTabs(pathname: string, products: Product[]) {
  const [section, ...segments] = pathname.split("/").filter(Boolean);

  if (section === "roadmap") {
    const { product, status } = parseRoadmapSegments(segments) ?? {};
    return [
      { href: roadmapPath({ status }), label: "All products", active: !product },
      ...products.map(({ name, slug }) => ({
        href: roadmapPath({ product: slug, status }),
        label: name,
        active: product === slug,
      })),
    ];
  }

  const base = section === "feedback" ? "/feedback" : "/changelog";
  const tabs = products.map(({ name, slug }) => ({
    href: `${base}/${slug}`,
    label: name,
    active: segments[0] === slug,
  }));
  // Every request belongs to one product, so feedback has no combined board.
  return section === "feedback" ? tabs : [{ href: base, label: "All products", active: !segments.length }, ...tabs];
}

export function ProductSwitcher({ products }: { products: Product[] }) {
  const tabs = getTabs(usePathname(), products);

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
