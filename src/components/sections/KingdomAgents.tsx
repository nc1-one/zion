"use client";

import React, { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useAssessment } from "@/components/assessment/AssessmentProvider";
import { BRANDS } from "@/components/products/brands";
import { Button } from "@/components/ui/Button";
import { PrayerAgent } from "@/components/agents/PrayerAgent";
import { FrontDeskAgent } from "@/components/agents/FrontDeskAgent";
import { DiscipleshipAgent } from "@/components/agents/DiscipleshipAgent";
import { MissionsAgent } from "@/components/agents/MissionsAgent";
import { PRODUCTS, type Product } from "@/lib/quotes";
import { cn } from "@/lib/utils";

const AGENTS = [
  { id: "prayer", name: "Prayer and care", job: "Sorts prayer requests, flags urgent ones, and drafts replies.", Demo: PrayerAgent },
  { id: "desk", name: "Church front desk", job: "Answers members and visitors from your church's own pages.", Demo: FrontDeskAgent },
  { id: "discipleship", name: "Discipleship content", job: "Turns Sunday's sermon into guides, devotionals, and translations.", Demo: DiscipleshipAgent },
  { id: "missions", name: "Missions reports", job: "Turns field notes into donor updates and board reports.", Demo: MissionsAgent },
] as const;

// How an agent project runs, in order.
const STEPS = [
  { title: "Find the work", detail: "The repeat tasks that eat your team's week." },
  { title: "Set guardrails", detail: "What the agent may read, and what a person approves." },
  { title: "Build on Claude", detail: "Connected to the tools you already use." },
  { title: "Test on real work", detail: "Checked by your team before it goes live." },
  { title: "Train and support", detail: "We train your staff, then keep improving it." },
];

// Suite apps that already use AI.
const AI_APPS: Product["id"][] = ["pipeline", "sermon", "sentiment"];

export function KingdomAgents() {
  const { preset, prefillContact } = useAssessment();
  const [activeId, setActiveId] = useState<(typeof AGENTS)[number]["id"]>(AGENTS[0].id);
  const active = AGENTS.find((a) => a.id === activeId)!;
  const Demo = active.Demo;

  const showApp = (id: Product["id"]) => {
    window.dispatchEvent(new CustomEvent("zion:show-product", { detail: id }));
  };

  return (
    <section id="ai" className="py-24 md:py-32 px-5 md:px-10 theme-dark bg-night">
      <div className="max-w-[1240px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] gap-x-16 gap-y-6 items-end">
          <h2 className="heading-section text-ink max-w-[13ch]">AI agents for the Kingdom</h2>
          <div>
            <p className="text-[1.1rem] leading-relaxed text-ink-soft max-w-[32rem]">
              We build AI agents for churches, ministries, and nonprofits. They take on the repeat work, and a person approves anything they send.
            </p>
            <p className="mt-2 text-[0.95rem] text-graphite">Built on Claude by Anthropic. Try four below.</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button onClick={() => preset({ buildTypes: ["ai"] })}>
                Scope an AI agent <ArrowRight size={16} />
              </Button>
              <Button variant="ghost" onClick={() => prefillContact({ message: "We'd like help using AI in our ministry." })}>
                Talk to the team
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-14 md:mt-16 grid grid-cols-1 lg:grid-cols-[15.5rem_minmax(0,1fr)] gap-5 lg:gap-8">
          <div
            role="tablist"
            aria-label="AI agents"
            className="flex lg:flex-col gap-1.5 overflow-x-auto -mx-5 px-5 lg:mx-0 lg:px-0 pb-1 lg:pb-0"
          >
            {AGENTS.map((a) => {
              const on = a.id === activeId;
              return (
                <button
                  key={a.id}
                  id={`agent-tab-${a.id}`}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls="agent-panel"
                  onClick={() => setActiveId(a.id)}
                  className={cn(
                    "shrink-0 text-left rounded-xl px-3.5 py-2.5 lg:py-3 ring-1 cursor-pointer transition-[background-color,box-shadow]",
                    on ? "bg-sheet ring-gold/60" : "ring-rule lg:ring-transparent hover:bg-sheet/60",
                  )}
                >
                  <span className={cn("block text-[0.92rem] font-semibold whitespace-nowrap", on ? "text-ink" : "text-ink-soft")}>{a.name}</span>
                  <span className="hidden lg:block mt-1 text-[0.8rem] leading-snug text-graphite">{a.job}</span>
                </button>
              );
            })}
          </div>
          <div id="agent-panel" role="tabpanel" aria-labelledby={`agent-tab-${active.id}`} className="min-w-0">
            <p className="lg:hidden mb-3 text-[0.92rem] text-graphite">{active.job}</p>
            <Demo key={active.id} />
          </div>
        </div>
        <p className="mt-5 lg:pl-[17.5rem] text-[0.82rem] text-graphite">
          Every agent: you choose what it can read · a person approves what it sends · we train your team
        </p>

        <div className="mt-16 md:mt-20">
          <h3 className="text-[0.82rem] font-medium text-mist">How we build an agent</h3>
          <ol className="mt-4 grid grid-cols-1 lg:grid-cols-5 lg:gap-x-8 border-t border-rule lg:border-t-0">
            {STEPS.map((step, i) => (
              <li key={step.title} className="grid grid-cols-[2rem_minmax(0,1fr)] lg:block py-5 border-b border-rule lg:border-b-0 lg:border-t lg:border-gold/30">
                <span className="text-[0.95rem] font-semibold tabular-nums text-gold-bright">{i + 1}</span>
                <span className="lg:block lg:mt-2">
                  <span className="block text-[1.05rem] font-semibold tracking-[-0.01em] text-ink">{step.title}</span>
                  <span className="block mt-1 text-[0.9rem] leading-snug text-graphite">{step.detail}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-x-5 gap-y-3">
          <span className="text-[0.82rem] font-medium text-mist">AI in the Zion Suite</span>
          {AI_APPS.map((id) => {
            const app = PRODUCTS.find((p) => p.id === id)!;
            return (
              <button key={id} type="button" onClick={() => showApp(id)} className="group inline-flex items-center gap-2 cursor-pointer">
                <span className="shrink-0 [&>svg]:w-6 [&>svg]:h-6" aria-hidden>
                  {BRANDS[id].mark}
                </span>
                <span className="text-[0.9rem] font-medium text-ink-soft group-hover:text-ink underline decoration-rule underline-offset-4 group-hover:decoration-gold transition-colors">
                  {app.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
