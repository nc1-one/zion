"use client";

import React, { useEffect, useRef, useState } from "react";
import { FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentFrame, useAgentRun } from "./AgentFrame";

const STEPS = ["Read the question", "Search the church's pages", "Answer, or pass to a person"];

const SOURCES = ["Visit us page", "Giving page", "Kids ministry page", "Events calendar", "Staff directory"];

// Sample questions and answers for a made-up church.
const QA: { q: string; a: string; source?: string; handoff?: string }[] = [
  {
    q: "What time are Sunday services?",
    a: "Sundays at 9:00 and 11:00 AM in English, and 4:00 PM in Tagalog. Parking is free in the basement; enter from Mabini Street.",
    source: "Visit us page",
  },
  {
    q: "Can I give through GCash?",
    a: "Yes. Scan the GCash QR code on our Giving page, or use Maya or a card on the same page. You'll get a receipt by text.",
    source: "Giving page",
  },
  {
    q: "Is there something for my kids?",
    a: "Yes. Kids Church runs during the 9:00 and 11:00 AM services for ages 3 to 11, with a nursery for babies. Check in at the Kids desk on the 2nd floor.",
    source: "Kids ministry page",
  },
  {
    q: "Can someone pray with me?",
    a: "Of course. I've passed your request to our care team, and someone will reach out today. If it's urgent, please call the church office now.",
    handoff: "Passed to the prayer and care agent",
  },
  {
    q: "Are you open on December 26?",
    a: "That isn't on our schedule yet, so I won't guess. I've asked the church office, and they'll reply here by tomorrow noon.",
    handoff: "Not in the church's pages, so it asked the office",
  },
];

export function FrontDeskAgent() {
  const { phase, done, finished, run } = useAgentRun(STEPS.length);
  const [answered, setAnswered] = useState<number[]>([]);
  const [current, setCurrent] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const ask = (i: number) => {
    if (current !== null) setAnswered((a) => [...a, current]);
    setCurrent(i);
    run();
  };

  // Keep the newest message in view.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [current, phase]);

  const asked = [...answered, ...(current !== null ? [current] : [])];
  const remaining = QA.map((_, i) => i).filter((i) => !asked.includes(i));
  const busy = current !== null && !done;
  const active = current !== null ? QA[current] : null;

  return (
    <AgentFrame
      title="Church front desk agent"
      where="Grace Fellowship website and Messenger"
      steps={STEPS}
      phase={phase}
      doneLabel="Answers come only from the church's own pages. Anything else goes to a person."
    >
      <div className="grid md:grid-cols-[14rem_minmax(0,1fr)]">
        <aside className="px-4 sm:px-5 py-4 border-b md:border-b-0 md:border-r border-rule bg-paper">
          <p className="text-[0.76rem] font-medium text-mist">Answers only from</p>
          <ul className="mt-2 space-y-1">
            {SOURCES.map((s) => {
              const hit = active?.source === s && finished(0);
              return (
                <li key={s} className={cn("flex items-center gap-2 px-2 py-1.5 -mx-2 rounded-md text-[0.84rem] transition-colors", hit ? "bg-gold-wash text-ink font-medium" : "text-graphite")}>
                  <FileText size={14} className={hit ? "text-gold-deep" : "text-mist"} aria-hidden />
                  {s}
                </li>
              );
            })}
          </ul>
        </aside>

        <div className="flex flex-col min-w-0">
          <div ref={scrollRef} className="h-[19rem] overflow-y-auto px-4 sm:px-5 py-4 space-y-3" aria-live="polite">
            <Bubble from="agent">Hi! I answer questions about Grace Fellowship: services, giving, kids, and prayer. What would you like to know?</Bubble>
            {asked.map((i) => {
              const item = QA[i];
              const pending = i === current && !done;
              return (
                <React.Fragment key={i}>
                  <Bubble from="visitor">{item.q}</Bubble>
                  {pending ? (
                    <p className="flex items-center gap-1 pl-1 text-[0.8rem] text-mist">
                      <span className="sr-only">The agent is </span>
                      {phase === 1 ? "Searching the church's pages" : phase === 2 ? "Writing an answer" : "Reading"}
                      <span className="inline-flex gap-0.5 ml-1" aria-hidden>
                        <span className="w-1 h-1 rounded-full bg-mist animate-pulse" />
                        <span className="w-1 h-1 rounded-full bg-mist animate-pulse [animation-delay:150ms]" />
                        <span className="w-1 h-1 rounded-full bg-mist animate-pulse [animation-delay:300ms]" />
                      </span>
                    </p>
                  ) : (
                    <div>
                      <Bubble from="agent">{item.a}</Bubble>
                      <p className="mt-1 pl-1 text-[0.75rem] text-mist">{item.source ? `From: ${item.source}` : item.handoff}</p>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
          <div className="px-4 sm:px-5 py-3 border-t border-rule">
            <p className="text-[0.76rem] text-mist">{remaining.length ? "Try a question" : "That's every sample question."}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {remaining.map((i) => (
                <button
                  key={i}
                  type="button"
                  disabled={busy}
                  onClick={() => ask(i)}
                  className="px-3 py-1.5 rounded-full ring-1 ring-rule text-[0.82rem] text-ink-soft enabled:hover:ring-gold enabled:hover:text-ink enabled:cursor-pointer disabled:opacity-50 transition-[box-shadow,color]"
                >
                  {QA[i].q}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AgentFrame>
  );
}

function Bubble({ from, children }: { from: "agent" | "visitor"; children: React.ReactNode }) {
  return (
    <p
      className={cn(
        "w-fit max-w-[85%] px-3.5 py-2.5 rounded-2xl text-[0.88rem] leading-relaxed",
        from === "visitor" ? "ml-auto bg-ink text-sheet rounded-br-md" : "bg-raised text-ink rounded-bl-md",
      )}
    >
      {children}
    </p>
  );
}
