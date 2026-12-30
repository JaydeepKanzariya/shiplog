import { DocsSidebar } from "@/components/docs-sidebar";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

// Reads nothing from the database, so every docs page stays fully static.
export default function DocsLayout({ children }: LayoutProps<"/docs">) {
  return (
    <>
      <SiteHeader />
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[15rem_1fr]">
        <aside className="max-md:order-last max-md:border-t max-md:border-border max-md:pt-8">
          <DocsSidebar />
        </aside>
        <main id="content" className="min-w-0">{children}</main>
      </div>
      <SiteFooter />
    </>
  );
}
