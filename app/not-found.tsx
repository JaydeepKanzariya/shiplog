import type { Metadata } from "next";
import { ButtonLink } from "@/components/button-link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="m-auto grid justify-items-center gap-4 px-4 py-20 text-center">
      <h1 className="text-[39px]">Page not found</h1>
      <p className="max-w-prose text-muted">Check the address, or start again from the home page.</p>
      <ButtonLink href="/">Go to the home page</ButtonLink>
    </main>
  );
}
