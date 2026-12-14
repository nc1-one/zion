import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { AgentOffice } from "@/components/agents/AgentOffice";
import { AgentDemos } from "@/components/agents/AgentDemos";
import { HowItWorks } from "@/components/agents/HowItWorks";
import { buttonClass } from "@/components/ui/Button";
import { BRANDS } from "@/components/products/brands";
import { demoPath } from "@/components/products/showcase";
import { PRODUCTS, type Product } from "@/lib/quotes";
import { SITE_NAME } from "@/lib/seo";

const TITLE = "Agentic AI for the Kingdom";
const DESCRIPTION =
  "AI agents for churches, ministries, and nonprofits. They work together on your repeat work, and your team stays in charge. Built on Claude. Try them live.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/ai" },
  openGraph: { type: "website", url: "/ai", siteName: SITE_NAME, title: `${TITLE} · ${SITE_NAME}`, description: DESCRIPTION },
  twitter: { card: "summary_large_image", title: `${TITLE} · ${SITE_NAME}`, description: DESCRIPTION },
};

// Home-page links that start an AI scope or open the contact form.
const SCOPE_AI = "/?scope=ai#assessment";
const CONTACT = "/?ask=ai#contact";

const AGENTIC = [
  { term: "Reads", detail: "Your inbox, forms, files, and the pages you allow." },
  { term: "Decides", detail: "What each item is and what happens next." },
  { term: "Acts", detail: "Drafts, sorts, translates, and updates your tools." },
  { term: "Hands off", detail: "To another agent, or to a person." },
];

const WHERE = [
  { who: "Churches", agents: ["Prayer and care", "Front desk", "Guest follow-up", "Volunteer scheduling"] },
  { who: "Ministries and missions", agents: ["Field reports", "Donor updates", "Grant reports"] },
  { who: "Schools", agents: ["Enrollment questions", "Lesson materials", "Parent updates"] },
  { who: "Nonprofits", agents: ["Intake", "Case notes", "Board reports"] },
  { who: "Faith-driven businesses", agents: ["Customer questions", "Orders", "Weekly reports"] },
];

const GUARDRAILS = [
  "You choose what each agent can read.",
  "Anything sensitive goes to a person.",
  "Urgent messages alert someone right away.",
  "Every step is logged.",
];

const STEPS = [
  { title: "Find the work", detail: "The tasks that eat your week." },
  { title: "Set guardrails", detail: "What it reads. What a person approves." },
  { title: "Build on Claude", detail: "Connected to your tools." },
  { title: "Test on real work", detail: "Your team checks it first." },
  { title: "Train and support", detail: "We train your staff and keep improving it." },
];

const AI_APPS: Product["id"][] = ["pipeline", "sermon", "sentiment"];

const FAQ = [
  { q: "Which AI do you use?", a: "Claude, by Anthropic." },
  { q: "Will it replace our staff?", a: "No. It takes the repeat work. People make the calls." },
  { q: "What does it cost?", a: "It depends on the work. A free scope gives you a total." },
  { q: "How long does it take?", a: "About 9 weeks for a two-agent church project. Your scope shows your timeline." },
  { q: "Can it work in Tagalog?", a: "Yes. Agents can read and write in more than one language." },
];

export default function AIPage() {
  return (
    <>
      <Navbar home={false} />
      <main className="min-h-screen">
        <section className="pt-[calc(var(--nav-height)+3rem)] md:pt-[calc(var(--nav-height)+5rem)] pb-16 md:pb-20 px-5 md:px-10">
          <div className="max-w-[1240px] mx-auto">
            <h1 className="heading-hero text-ink max-w-[14ch]">Agentic AI for the Kingdom</h1>
            <p className="mt-7 text-[1.4rem] leading-[1.35] font-medium tracking-[-0.015em] text-ink max-w-[34rem]">
              AI agents that work together on your ministry&rsquo;s repeat work. Your team stays in charge.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={SCOPE_AI} className={buttonClass("gold")}>
                Scope an AI agent <ArrowRight size={16} />
              </Link>
              <Link href={CONTACT} className={buttonClass("ghost")}>
                Talk to the team
              </Link>
            </div>
          </div>
        </section>

        <section className="py-20 md:py-28 px-5 md:px-10 theme-dark bg-night">
          <div className="max-w-[1240px] mx-auto">
            <HowItWorks as="h2" />

            <h2 className="mt-20 md:mt-24 text-[1.6rem] md:text-[2rem] font-semibold tracking-[-0.025em] text-ink">Watch them work together</h2>
            <p className="mt-2 text-[1rem] text-graphite">Tap an agent to try it.</p>
            <AgentOffice className="mt-8" />

            <h2 className="mt-20 md:mt-24 text-[1.6rem] md:text-[2rem] font-semibold tracking-[-0.025em] text-ink">Try one</h2>
            <p className="mt-2 mb-8 text-[1rem] text-graphite">Four agents, running on sample data.</p>
            <AgentDemos />
          </div>
        </section>

        <section className="py-24 md:py-32 px-5 md:px-10">
          <div className="max-w-[1240px] mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-12 lg:gap-20 items-start">
            <div>
              <h2 className="heading-section text-ink">What makes it agentic</h2>
              <p className="mt-6 text-[1.1rem] leading-[1.6] text-graphite max-w-[26rem]">A chatbot answers. An agent gets the work done.</p>
            </div>
            <dl className="border-t border-rule">
              {AGENTIC.map((row) => (
                <div key={row.term} className="grid grid-cols-[7rem_1fr] sm:grid-cols-[9rem_1fr] gap-4 py-5 border-b border-rule">
                  <dt className="text-[1.05rem] font-semibold text-ink">{row.term}</dt>
                  <dd className="text-[1rem] text-graphite">{row.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="py-24 md:py-32 px-5 md:px-10 bg-paper border-y border-rule">
          <div className="max-w-[1240px] mx-auto">
            <h2 className="heading-section text-ink max-w-[18ch]">Agents for every part of the Kingdom</h2>
            <ul className="mt-12 border-t border-ink/25">
              {WHERE.map((row) => (
                <li key={row.who} className="border-b border-rule">
                  <Link
                    href={SCOPE_AI}
                    className="group grid grid-cols-1 md:grid-cols-[16rem_minmax(0,1fr)_auto] gap-x-8 gap-y-1.5 items-baseline py-5 no-underline"
                  >
                    <span className="text-[1.15rem] font-semibold tracking-[-0.015em] text-ink">{row.who}</span>
                    <span className="text-[0.95rem] text-graphite">{row.agents.join(" · ")}</span>
                    <span className="flex items-center gap-1.5 text-[0.85rem] font-medium text-graphite group-hover:text-gold-bright transition-colors">
                      Scope this <ArrowRight size={14} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="py-24 md:py-32 px-5 md:px-10">
          <div className="max-w-[1240px] mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-12 lg:gap-20 items-start">
            <h2 className="heading-section text-ink">Your team stays in charge</h2>
            <ul className="border-t border-rule">
              {GUARDRAILS.map((line) => (
                <li key={line} className="flex items-start gap-3 py-5 border-b border-rule text-[1.05rem] text-ink">
                  <Check size={18} className="mt-1 shrink-0 text-good" aria-hidden />
                  {line}
                </li>
              ))}
            </ul>
          </div>

          <div className="max-w-[1240px] mx-auto mt-24 md:mt-32">
            <h2 className="text-[1.6rem] md:text-[2rem] font-semibold tracking-[-0.025em] text-ink">How we build an agent</h2>
            <ol className="mt-8 grid grid-cols-1 lg:grid-cols-5 lg:gap-x-8 border-t border-rule lg:border-t-0">
              {STEPS.map((step, i) => (
                <li key={step.title} className="grid grid-cols-[2rem_minmax(0,1fr)] lg:block py-5 border-b border-rule lg:border-b-0 lg:border-t lg:border-gold/40">
                  <span className="text-[0.95rem] font-semibold tabular-nums text-gold-deep">{i + 1}</span>
                  <span className="lg:block lg:mt-2">
                    <span className="block text-[1.05rem] font-semibold tracking-[-0.01em] text-ink">{step.title}</span>
                    <span className="block mt-1 text-[0.92rem] leading-snug text-graphite">{step.detail}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="max-w-[1240px] mx-auto mt-24 md:mt-32 grid grid-cols-1 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-12 lg:gap-20 items-start">
            <div>
              <h2 className="text-[1.6rem] md:text-[2rem] font-semibold tracking-[-0.025em] text-ink">AI in the Zion Suite</h2>
              <p className="mt-2 text-[1rem] text-graphite">Ready-made apps with AI built in.</p>
            </div>
            <ul className="border-t border-rule">
              {AI_APPS.map((id) => {
                const app = PRODUCTS.find((p) => p.id === id)!;
                return (
                  <li key={id} className="border-b border-rule">
                    <Link href={demoPath(id)} className="group flex items-center gap-3 py-4 no-underline">
                      <span className="shrink-0 [&>svg]:w-7 [&>svg]:h-7" aria-hidden>
                        {BRANDS[id].mark}
                      </span>
                      <span className="flex-1 text-[1.05rem] font-semibold text-ink">{app.name}</span>
                      <span className="flex items-center gap-1.5 text-[0.85rem] font-medium text-graphite group-hover:text-gold-bright transition-colors">
                        Open demo <ArrowRight size={14} />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="max-w-[1240px] mx-auto mt-24 md:mt-32 grid grid-cols-1 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-12 lg:gap-20 items-start">
            <h2 className="text-[1.6rem] md:text-[2rem] font-semibold tracking-[-0.025em] text-ink">Questions</h2>
            <div className="border-t border-rule">
              {FAQ.map((item) => (
                <details key={item.q} className="group border-b border-rule">
                  <summary className="flex items-center justify-between gap-4 py-5 cursor-pointer list-none text-[1.05rem] font-semibold text-ink [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <span className="shrink-0 text-[1.3rem] leading-none text-mist transition-transform group-open:rotate-45" aria-hidden>
                      +
                    </span>
                  </summary>
                  <p className="pb-5 -mt-1 text-[1rem] text-graphite">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 md:py-24 px-5 md:px-10 bg-paper border-t border-rule">
          <div className="max-w-[1240px] mx-auto flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div>
              <h2 className="heading-section text-ink">Start with a free scope</h2>
              <p className="mt-4 text-[1.1rem] text-graphite">Eight questions. A roadmap, timeline, and price.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link href={SCOPE_AI} className={buttonClass("gold")}>
                Scope an AI agent <ArrowRight size={16} />
              </Link>
              <Link href={CONTACT} className={buttonClass("ghost")}>
                Talk to the team
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer home={false} />
    </>
  );
}
