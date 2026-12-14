import React from "react";
import { cn } from "@/lib/utils";

// What agents do for a ministry, step by step. The steps use the same names
// as the stations in the agent office below, so the two read together.
const STEPS = [
  { term: "Inbox", detail: "Prayer requests, questions, sermons, and field notes come in from your forms, Messenger, and email." },
  { term: "Agents", detail: "A coordinator sends each one to the right agent. The agent answers, drafts, or sorts it." },
  { term: "Your team", detail: "Approves what goes out. Urgent messages reach a person right away." },
  { term: "Done", detail: "Replies, guides, and reports go out. Your staff spend their time with people, not inboxes." },
];

export function HowItWorks({ as: Heading = "h3", className }: { as?: "h2" | "h3"; className?: string }) {
  return (
    <div className={className}>
      <Heading
        className={cn(
          "font-semibold tracking-[-0.02em] text-ink",
          Heading === "h2" ? "text-[1.6rem] md:text-[2rem] tracking-[-0.025em]" : "text-[1.15rem] tracking-[-0.01em]",
        )}
      >
        How it works for you
      </Heading>
      <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8">
        {STEPS.map((step) => (
          <div key={step.term} className="py-5 border-t border-gold/40">
            <dt className="text-[1.05rem] font-semibold text-ink">{step.term}</dt>
            <dd className="mt-1.5 text-[0.95rem] leading-relaxed text-graphite">{step.detail}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
