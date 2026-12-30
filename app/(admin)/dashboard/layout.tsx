import type { Metadata } from "next";
import { DashboardNav } from "@/components/dashboard-nav";
import { SiteHeader } from "@/components/site-header";

// SSR for every dashboard page: without this, pages that read no request data would be built once and go stale.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { robots: { index: false } };

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <>
      <SiteHeader />
      <div className="mx-auto grid w-full max-w-6xl flex-1 content-start gap-6 px-4 py-6 sm:px-6 md:grid-cols-[13rem_1fr] md:gap-10 md:py-10">
        <aside className="min-w-0">
          <DashboardNav />
        </aside>
        <main id="content" className="min-w-0">{children}</main>
      </div>
    </>
  );
}
