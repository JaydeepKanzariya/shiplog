"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV_LINKS } from "@/lib/constants";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

/** On the home page the header takes the hero's colours until the hero scrolls away. */
function useOverHero(isHome: boolean) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const hero = isHome && document.getElementById("hero");
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: "-80px 0px 0px",
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [isHome]);

  return isHome && visible;
}

/** Closes the mobile menu on Escape or a press outside it. */
function useDismiss() {
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function dismiss(event: KeyboardEvent | PointerEvent) {
      const details = menu.current;
      if (!details?.open) return;
      if (event instanceof KeyboardEvent) {
        if (event.key !== "Escape") return;
        details.querySelector("summary")?.focus();
      } else if (details.contains(event.target as Node)) return;
      details.open = false;
    }
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", dismiss);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", dismiss);
    };
  }, []);

  return menu;
}

export function SiteHeader() {
  const menu = useDismiss();
  const pathname = usePathname();
  const overHero = useOverHero(pathname === "/");

  const links = NAV_LINKS.map(({ href, label }) => {
    const active = pathname === href || pathname.startsWith(`${href}/`);
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className="flex min-h-11 items-center rounded-lg px-3 font-medium hover:bg-current/10 aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8"
      >
        {label}
      </Link>
    );
  });

  return (
    <header
      className={`sticky top-0 z-20 border-b transition-colors duration-250 ${
        overHero
          ? "border-transparent bg-hero text-on-hero"
          : "border-border bg-surface/80 text-text backdrop-blur-md"
      }`}
    >
      <a
        href="#content"
        className="sr-only rounded-lg bg-surface font-medium text-text focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-10 focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-1 px-4 sm:px-6">
        <Link href="/" className="mr-auto flex min-h-11 items-center gap-2 font-display text-[22px] font-bold tracking-tight">
          <Logo className={overHero ? undefined : "text-accent"} />
          ShipLog
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {links}
        </nav>
        <ThemeToggle />
        {/* The key closes the menu after navigation. */}
        <details key={pathname} ref={menu} className="relative md:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center rounded-lg px-3 font-medium [&::-webkit-details-marker]:hidden">
            Menu
          </summary>
          {/* A link to the current page doesn't change the key, so close it here too. */}
          <nav
            aria-label="Main"
            onClick={() => menu.current?.removeAttribute("open")}
            className="card absolute right-0 mt-2 grid w-48 p-2 text-text shadow-xl"
          >
            {links}
          </nav>
        </details>
      </div>
    </header>
  );
}
