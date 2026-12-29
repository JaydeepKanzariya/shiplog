import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Announcer } from "@/components/announcer";
import { buttonStyles } from "@/components/button-link";
import { EmptyState } from "@/components/empty-state";
import { SelectField } from "@/components/select-field";
import { StatusSelect } from "@/components/status-select";
import { FEEDBACK_STATUSES, FEEDBACK_STATUS_LABELS } from "@/lib/constants";
import { listFeedback } from "@/lib/data/feedback";
import { listProducts } from "@/lib/data/products";
import { formatDate } from "@/lib/format";
import { feedbackFilterSchema } from "@/lib/validations";

export const metadata: Metadata = { title: "Feedback inbox" };

export default async function InboxPage({ searchParams }: PageProps<"/dashboard/feedback">) {
  const filters = feedbackFilterSchema.parse(await searchParams);
  const [requests, products] = await Promise.all([listFeedback(filters), listProducts()]);
  const filtered = Object.values(filters).some(Boolean);

  return (
    <>
      <h1 id="page-heading" tabIndex={-1} className="text-[31px]">
        Feedback inbox
      </h1>

      <Form key={JSON.stringify(filters)} action="/dashboard/feedback" className="mt-6 grid gap-4 sm:grid-cols-3">
        <SelectField
          name="product"
          label="Product"
          placeholder="All products"
          defaultValue={filters.product}
          options={products.map(({ slug, name }) => ({ value: slug, label: name }))}
        />
        <SelectField
          name="status"
          label="Status"
          placeholder="All statuses"
          defaultValue={filters.status}
          options={FEEDBACK_STATUSES.map((value) => ({ value, label: FEEDBACK_STATUS_LABELS[value] }))}
        />
        <div className="flex items-end gap-3">
          <button type="submit" className={`${buttonStyles.secondary} cursor-pointer`}>
            Filter
          </button>
          {filtered && (
            <Link href="/dashboard/feedback" className="flex min-h-11 items-center underline underline-offset-4">
              Clear
            </Link>
          )}
        </div>
      </Form>

      <p className="mt-6 text-muted">
        {requests.length} {requests.length === 1 ? "request" : "requests"}
      </p>

      <Announcer key={JSON.stringify(filters)}>
        {requests.length ? (
          <ul className="card mt-3 divide-y divide-border">
            {requests.map((request) => (
              <li key={request.id} className="flex flex-wrap items-start gap-x-4 gap-y-3 p-4">
                <p className="w-12 shrink-0 text-center font-semibold tabular-nums text-signal">
                  {request.upvoteCount}
                  <span className="block text-sm font-normal text-muted">
                    {request.upvoteCount === 1 ? "vote" : "votes"}
                  </span>
                </p>
                <div className="min-w-0 flex-1 basis-52">
                  <h2 className="text-xl wrap-anywhere">{request.title}</h2>
                  <p className="mt-2 whitespace-pre-line text-muted wrap-anywhere">{request.description}</p>
                  <p className="mt-2 text-sm text-muted wrap-anywhere">
                    {request.product.name}, {request.authorName}, {formatDate(request.createdAt)}
                  </p>
                </div>
                <StatusSelect feedbackId={request.id} title={request.title} status={request.status} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-3">
            <EmptyState title={filtered ? "No requests match" : "No requests yet"}>
              {filtered ? "Choose another filter, or clear it." : "Requests from your feedback boards appear here."}
            </EmptyState>
          </div>
        )}
      </Announcer>
    </>
  );
}
