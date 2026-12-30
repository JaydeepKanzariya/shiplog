import Link from "next/link";
import { NAV_LINKS } from "@/lib/constants";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border text-sm text-muted">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-x-6 px-4 py-2 sm:px-6 lg:flex-row lg:justify-between">
        <p className="flex min-h-11 items-center gap-2">
          <Logo className="size-4 text-accent" />
          <span className="font-display font-bold text-text">ShipLog</span>
          <span>© 2026</span>
        </p>
        <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-5">
          {NAV_LINKS.map(({ href, label }) => (
            <Link key={href} href={href} className="flex min-h-11 items-center transition-colors hover:text-text">
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
