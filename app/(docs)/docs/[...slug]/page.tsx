import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocContent } from "@/components/doc-content";
import { DOCS, getDoc } from "@/content/docs";

// SSG: every docs page is built once, and any other path is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return DOCS.map((doc) => ({ slug: doc.slug.split("/") }));
}

type Props = PageProps<"/docs/[...slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doc = getDoc((await params).slug.join("/"));
  return doc ? { title: doc.title, description: doc.description } : {};
}

export default async function DocPage({ params }: Props) {
  const doc = getDoc((await params).slug.join("/"));
  if (!doc) notFound();

  return (
    <article>
      <h1 className="text-[39px]">{doc.title}</h1>
      <p className="mt-3 text-xl text-muted">{doc.description}</p>
      <DocContent blocks={doc.blocks} />
    </article>
  );
}
