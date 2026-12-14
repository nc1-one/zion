"use client";

import React, { useEffect, useEffectEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAssessment } from "@/components/assessment/AssessmentProvider";
import { AgentOffice } from "@/components/agents/AgentOffice";
import { AgentDemos } from "@/components/agents/AgentDemos";
import { HowItWorks } from "@/components/agents/HowItWorks";
import { Button, buttonClass } from "@/components/ui/Button";

export function KingdomAgents() {
  const { preset, prefillContact } = useAssessment();

  // Arriving from the AI page: /?scope=ai starts an AI scope, /?ask=ai fills in the contact form.
  const arrive = useEffectEvent((params: URLSearchParams) => {
    if (params.get("scope") === "ai") preset({ buildTypes: ["ai"] });
    else if (params.get("ask") === "ai") prefillContact({ message: "We'd like help using AI in our ministry." });
  });
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (!params.has("scope") && !params.has("ask")) return;
    const timer = window.setTimeout(() => arrive(params), 0);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <section id="ai" className="py-24 md:py-32 px-5 md:px-10 theme-dark bg-night">
      <div className="max-w-[1240px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] gap-x-16 gap-y-6 items-end">
          <h2 className="heading-section text-ink max-w-[13ch]">AI agents for the Kingdom</h2>
          <div>
            <p className="text-[1.15rem] leading-relaxed text-ink-soft max-w-[30rem]">Agents that do your ministry&rsquo;s repeat work. Your team stays in charge.</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button onClick={() => preset({ buildTypes: ["ai"] })}>
                Scope an AI agent <ArrowRight size={16} />
              </Button>
              <Link href="/ai" className={buttonClass("ghost")}>
                Learn more
              </Link>
            </div>
          </div>
        </div>

        <HowItWorks className="mt-16 md:mt-20" />

        <h3 className="mt-14 md:mt-16 text-[1.15rem] font-semibold tracking-[-0.01em] text-ink">Watch them work together</h3>
        <p className="mt-1 text-[0.95rem] text-graphite">Tap an agent to try it.</p>
        <AgentOffice className="mt-4" />

        <h3 className="mt-16 md:mt-20 mb-4 text-[1.15rem] font-semibold tracking-[-0.01em] text-ink">Try one</h3>
        <AgentDemos />

        <Link href="/ai" className="group mt-14 flex items-center justify-between gap-4 py-5 border-y border-rule text-ink no-underline">
          <span className="text-[1.05rem] font-semibold">Agentic AI for the Kingdom: how it works</span>
          <ArrowRight size={18} className="shrink-0 text-gold-bright transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
