import { ProductSwitcher } from "@/components/product-switcher";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { listProducts } from "@/lib/data/products";

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  const products = await listProducts();
  return (
    <>
      <SiteHeader />
      <ProductSwitcher products={products.map(({ name, slug }) => ({ name, slug }))} />
      <main id="content" className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">{children}</main>
      <SiteFooter />
    </>
  );
}
