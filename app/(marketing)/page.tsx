import { ButtonLink } from "@/components/button-link";
import { ReleaseStack } from "@/components/release-stack";
import { WidgetPreview } from "@/components/widget-preview";
import { embedCode } from "@/lib/embed";

const STEPS = [
  { title: "Publish an update", text: "Write what changed, pick a type and version, and publish. It appears on your public changelog straight away." },
  { title: "Hear what people want", text: "Users send feature requests and vote for the ones they need most. No account required." },
  { title: "Ship it and say so", text: "Move a request to planned, in progress, then shipped. The public roadmap follows along." },
];

// SSG: nothing here changes between deploys.
export default function HomePage() {
  return (
    <>
      <section id="hero" className="overflow-hidden bg-hero text-on-hero">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-14 sm:px-6 lg:min-h-[620px] lg:grid-cols-2 lg:gap-10">
          <div>
            <h1 className="text-[clamp(2.75rem,6vw,4.5rem)] leading-[1.05]">Show people what you shipped.</h1>
            <p className="mb-8 mt-5 max-w-[42ch] text-xl text-hero-muted">
              Publish updates, collect feature requests and let users vote on what comes next.
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/changelog" variant="hero">
                Read the changelog
              </ButtonLink>
              <ButtonLink href="/docs" variant="heroOutline">
                View the docs
              </ButtonLink>
            </div>
          </div>
          <ReleaseStack />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <h2 className="max-w-[20ch] text-[39px]">From idea to announcement in one place</h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="reveal border-t-2 border-accent pt-5">
              <span className="text-muted">Step {index + 1}</span>
              <h3 className="mt-1 text-[25px]">{step.title}</h3>
              <p className="mt-3 text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-border bg-surface">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-24 sm:px-6 lg:grid-cols-2">
          <div className="min-w-0">
            <h2 className="text-[39px]">Put your updates on any website</h2>
            <p className="mb-7 mt-4 max-w-[52ch] text-muted">
              One script tag shows your latest five updates. The panel here is the widget itself, with live data.
            </p>
            <pre tabIndex={0} className="reveal mb-7 overflow-x-auto rounded-2xl border border-border bg-surface-2 p-6 text-sm">
              <code className="font-mono">{embedCode("pulse")}</code>
            </pre>
            <ButtonLink href="/docs/widget/install" variant="secondary">
              Read the widget docs
            </ButtonLink>
          </div>
          <WidgetPreview product="pulse" />
        </div>
      </section>
    </>
  );
}
