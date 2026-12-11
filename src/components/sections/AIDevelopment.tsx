"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUp } from "lucide-react";
import { useAssessment } from "@/components/assessment/AssessmentProvider";
import { BRANDS } from "@/components/products/brands";
import { Button } from "@/components/ui/Button";
import { PRODUCTS, type Product } from "@/lib/quotes";

const EASE = [0.16, 1, 0.3, 1] as const;

// The AI development pipeline, in the order a project runs.
const STEPS = [
  { title: "Find the work", detail: "The repeat tasks that eat your team's week." },
  { title: "Set guardrails", detail: "What the AI may see, and what a person approves." },
  { title: "Build on Claude", detail: "Connected to the tools you already use." },
  { title: "Test on real work", detail: "Checked against your team before it goes live." },
  { title: "Train and support", detail: "Your staff learn it. We stay to improve it." },
];

const USES = [
  "Assistants that answer from your own content",
  "First drafts: newsletters, reports, grant updates",
  "Inbox, forms, and feedback, sorted and summarized",
  "Reports from your data, on request",
];

// Suite apps that already put AI to work.
const AI_APPS: Product["id"][] = ["pipeline", "sermon", "sentiment"];

export function AIDevelopment() {
  const { preset, prefillContact } = useAssessment();
  const reduce = useReducedMotion();

  const showApp = (id: Product["id"]) => {
    window.dispatchEvent(new CustomEvent("zion:show-product", { detail: id }));
  };

  return (
    <section id="ai" className="py-24 md:py-32 px-5 md:px-10 bg-gold-wash border-t border-gold/25">
      <div className="max-w-[1240px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] gap-x-16 gap-y-6 items-end">
          <motion.h2
            className="heading-section text-ink"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            AI is here.
            <span className="block text-gold-bright">Use it for the Kingdom.</span>
          </motion.h2>
          <div>
            <p className="text-[1.1rem] leading-relaxed text-ink-soft max-w-[30rem]">
              We help your team put AI to work through our AI development pipeline, built on Claude by Anthropic.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button onClick={() => preset({ buildTypes: ["ai"] })}>
                Scope an AI project <ArrowRight size={16} />
              </Button>
              <Button variant="ghost" onClick={() => prefillContact({ message: "We'd like help using AI in our team." })}>
                Talk to the team
              </Button>
            </div>
          </div>
        </div>

        {/* The pipeline: a real sequence, left to right */}
        <div className="mt-16 md:mt-20">
          <h3 className="text-[0.82rem] font-medium text-mist">Our AI development pipeline</h3>
          <ol className="relative mt-4 grid grid-cols-1 lg:grid-cols-5 border-t border-gold/20">
            <motion.span
              aria-hidden
              className="hidden lg:block absolute left-0 right-0 -top-px h-px bg-gold origin-left"
              initial={{ scaleX: reduce ? 1 : 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: reduce ? 0 : 1.4, ease: EASE }}
            />
            {STEPS.map((step, i) => (
              <motion.li
                key={step.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: reduce ? 0 : 0.15 + i * 0.12, ease: EASE }}
                className="relative grid grid-cols-[2.75rem_minmax(0,1fr)] lg:block py-5 lg:pt-7 lg:pb-0 lg:pr-6 border-b border-gold/15 lg:border-b-0"
              >
                <span aria-hidden className="hidden lg:block absolute -top-[4px] left-0 w-[7px] h-[7px] rounded-full bg-gold" />
                <span className="font-mono text-[0.8rem] leading-[1.6rem] lg:leading-none text-gold-bright">{String(i + 1).padStart(2, "0")}</span>
                <span className="lg:block lg:mt-3">
                  <span className="block text-[1.1rem] font-semibold tracking-[-0.015em] text-ink">{step.title}</span>
                  <span className="block mt-1 text-[0.9rem] leading-snug text-graphite">{step.detail}</span>
                </span>
              </motion.li>
            ))}
          </ol>
        </div>

        <div className="mt-16 md:mt-20 grid grid-cols-1 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-x-16 gap-y-12">
          <div>
            <h3 className="text-[0.82rem] font-medium text-mist">What we build</h3>
            <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-8 border-t border-gold/20">
              {USES.map((use) => (
                <li key={use} className="py-3.5 border-b border-gold/15 text-[0.95rem] text-ink-soft">
                  {use}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-[0.82rem] font-medium text-mist">AI already in the suite</h3>
            <ul className="mt-4 border-t border-gold/20">
              {AI_APPS.map((id) => {
                const app = PRODUCTS.find((p) => p.id === id)!;
                return (
                  <li key={id} className="border-b border-gold/15">
                    <button type="button" onClick={() => showApp(id)} className="group w-full flex items-center gap-3 py-2.5 text-left cursor-pointer">
                      <span className="shrink-0 [&>svg]:w-7 [&>svg]:h-7" aria-hidden>
                        {BRANDS[id].mark}
                      </span>
                      <span className="flex-1 min-w-0 text-[0.95rem] font-medium text-ink">{app.name}</span>
                      <span className="shrink-0 flex items-center gap-1 text-[0.8rem] text-graphite group-hover:text-gold-bright transition-colors">
                        See demo <ArrowUp size={13} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
