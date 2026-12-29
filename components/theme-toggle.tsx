"use client";

import { useTheme } from "next-themes";

const icon = { width: 20, height: 20, fill: "none", stroke: "currentColor", strokeWidth: 1.5, "aria-hidden": true };

export function ThemeToggle() {
  const { resolvedTheme, systemTheme, setTheme } = useTheme();

  function toggle() {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    // Matching the device again means following it from now on.
    setTheme(next === systemTheme ? "system" : next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark theme"
      className="grid size-11 cursor-pointer place-items-center rounded-lg hover:bg-current/10"
    >
      <svg {...icon} viewBox="0 0 24 24" className="dark:hidden">
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" strokeLinejoin="round" />
      </svg>
      <svg {...icon} viewBox="0 0 24 24" className="hidden dark:block">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4" strokeLinecap="round" />
      </svg>
    </button>
  );
}
