"use client";

import Form from "next/form";
import Link from "next/link";
import type { ComponentProps } from "react";

// Filtering rebuilds the form, so focus moves to the heading instead of being lost.
const focusHeading = () => document.getElementById("page-heading")?.focus();

export function FilterForm(props: ComponentProps<typeof Form>) {
  return <Form {...props} onSubmit={focusHeading} />;
}

export function ClearLink({ href }: { href: string }) {
  return (
    <Link href={href} onClick={focusHeading} className="flex min-h-11 items-center underline underline-offset-4">
      Clear
    </Link>
  );
}
