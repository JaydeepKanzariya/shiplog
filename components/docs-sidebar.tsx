import { docSections } from "@/content/docs";
import { DocsLink } from "./docs-link";

export function DocsSidebar() {
  return (
    <nav aria-label="Docs" className="grid gap-6 md:sticky md:top-24">
      {docSections().map(({ section, docs }) => (
        <div key={section}>
          <p className="px-3 text-sm font-medium text-muted">{section}</p>
          <ul className="mt-1">
            {docs.map((doc) => (
              <li key={doc.slug}>
                <DocsLink href={`/docs/${doc.slug}`}>{doc.title}</DocsLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
