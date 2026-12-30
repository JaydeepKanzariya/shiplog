import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description: "What ShipLog is and how it uses each Next.js rendering strategy.",
};

const STRATEGIES = [
  { name: "Static (SSG)", pages: "Home, About, Docs", reason: "The content only changes when the site is deployed." },
  { name: "Regenerated (ISR)", pages: "Changelog, Roadmap", reason: "Read often and updated now and then. Pages are served from cache and rebuilt after 60 seconds or when something is published." },
  { name: "Per request (SSR)", pages: "Feedback board, Dashboard", reason: "They show your own votes or live data, which can’t be shared between visitors." },
  { name: "In the browser (CSR)", pages: "Changelog search", reason: "Results change with every key you press." },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-[clamp(2.25rem,5vw,3.25rem)]">About ShipLog</h1>
      <p className="mt-5 text-xl text-muted">
        ShipLog helps software teams tell users what changed and hear what they want next. Publish a release note, let
        people vote on requests, and show your latest updates on your own website with one script tag.
      </p>

      <h2 className="mt-14 text-[31px]">How each page is rendered</h2>
      <dl className="mt-6 divide-y divide-border border-y border-border">
        {STRATEGIES.map(({ name, pages, reason }) => (
          <div key={name} className="grid gap-1 py-5 sm:grid-cols-[12rem_1fr] sm:gap-6">
            <dt className="font-medium">{name}</dt>
            <dd>
              {pages}
              <p className="mt-1 text-muted">{reason}</p>
            </dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-14 text-[31px]">Two ways to change data</h2>
      <p className="mt-4 text-muted">
        ShipLog’s own forms use Server Actions. Other websites and tools use the REST API. Both call the same data
        functions, so the rules are written once.
      </p>
    </div>
  );
}
