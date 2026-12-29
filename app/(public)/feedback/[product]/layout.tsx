import { notFound } from "next/navigation";
import { buttonStyles } from "@/components/button-link";
import { FeedbackForm } from "@/components/feedback-form";
import { getProductBySlug } from "@/lib/data/products";

/** The product is checked here, above loading.tsx: once loading starts, the response can't become a 404. */
export default async function FeedbackLayout({ children, params }: LayoutProps<"/feedback/[product]">) {
  const product = await getProductBySlug((await params).product);
  if (!product) notFound();

  return (
    <>
      <h1 className="text-[39px]">{product.name} feedback</h1>
      <p className="mt-3 max-w-[60ch] text-xl text-muted">Vote for what you need, or ask for something new.</p>
      <a href="#request" className={`${buttonStyles.secondary} mt-5 lg:hidden`}>
        Request a feature
      </a>

      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1fr_20rem]">
        <div>{children}</div>
        <section id="request" className="card p-6 lg:sticky lg:top-24">
          <h2 className="mb-5 text-[25px]">Request a feature</h2>
          <FeedbackForm key={product.id} productId={product.id} />
        </section>
      </div>
    </>
  );
}
