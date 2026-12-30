import type { Metadata } from "next";
import Link from "next/link";
import { CopyEmbedCode } from "@/components/copy-embed-code";
import { EmptyState } from "@/components/empty-state";
import { ProductForm } from "@/components/product-form";
import { listProducts } from "@/lib/data/products";
import { embedCode } from "@/lib/embed";

export const metadata: Metadata = { title: "Products" };

const linkStyle = "flex min-h-11 items-center underline underline-offset-4";

export default async function ProductsPage() {
  const products = await listProducts();

  return (
    <>
      <h1 className="text-[31px]">Products</h1>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1fr_20rem]">
        {products.length ? (
          <ul className="card min-w-0 divide-y divide-border">
            {products.map(({ id, name, slug, description, websiteUrl }) => (
              <li key={id} className="p-4">
                <h2 className="text-xl wrap-anywhere">{name}</h2>
                <p className="mt-2 text-muted wrap-anywhere">{description}</p>
                <div className="mt-2 flex flex-wrap gap-x-5">
                  <Link href={`/changelog/${slug}`} className={linkStyle}>
                    Changelog
                  </Link>
                  <Link href={`/feedback/${slug}`} className={linkStyle}>
                    Feedback
                  </Link>
                  {websiteUrl && (
                    <a href={websiteUrl} target="_blank" rel="noreferrer" className={linkStyle}>
                      Website
                    </a>
                  )}
                </div>
                <CopyEmbedCode code={embedCode(slug)} productName={name} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No products yet">Add your first product with the form.</EmptyState>
        )}

        <section aria-labelledby="add-product" className="card p-6">
          <h2 id="add-product" className="mb-5 text-[25px]">
            Add a product
          </h2>
          <ProductForm />
        </section>
      </div>
    </>
  );
}
