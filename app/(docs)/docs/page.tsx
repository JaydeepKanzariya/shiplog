import type { Metadata } from "next";
import Link from "next/link";
import { docSections } from "@/content/docs";

export const metadata: Metadata = {
  title: "Docs",
  description: "Use the ShipLog API and add the update widget to your website.",
};

export default function DocsPage() {
  return (
    <>
      <h1 className="text-[39px]">Docs</h1>
      <p className="mt-3 text-xl text-muted">Use the API, or add the update widget to your website.</p>
      {docSections().map(({ section, docs }) => (
        <section key={section} className="mt-10">
          <h2 className="text-[25px]">{section}</h2>
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {docs.map((doc) => (
              <li key={doc.slug}>
                <Link href={`/docs/${doc.slug}`} className="group block py-4">
                  <span className="font-medium text-accent group-hover:underline">{doc.title}</span>
                  <span className="mt-0.5 block text-muted">{doc.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
