import Link from "next/link";
import type { ComponentProps } from "react";

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 font-medium transition-colors";

export const buttonStyles = {
  primary: `${base} bg-accent text-on-accent hover:bg-accent-hover`,
  secondary: `${base} border border-border bg-surface hover:bg-surface-2`,
  hero: `${base} bg-white text-[#17268F] hover:bg-hero-muted`,
  heroOutline: `${base} border border-hero-muted text-on-hero hover:bg-white/10`,
};

type Props = ComponentProps<typeof Link> & { variant?: keyof typeof buttonStyles };

export function ButtonLink({ variant = "primary", ...props }: Props) {
  return <Link className={buttonStyles[variant]} {...props} />;
}
