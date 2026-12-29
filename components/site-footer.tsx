import Link from "next/link";
import { NAV_LINKS } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-8 text-muted sm:px-6">
        <p className="mr-auto">ShipLog, a product changelog and feedback platform.</p>
        {NAV_LINKS.map(({ href, label }) => (
          <Link key={href} href={href} className="py-2 hover:text-text">
            {label}
          </Link>
        ))}
        <Link href="/dashboard" className="py-2 hover:text-text">
          Dashboard
        </Link>
      </div>
    </footer>
  );
}
