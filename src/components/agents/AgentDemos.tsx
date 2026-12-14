"use client";

import React, { useState } from "react";
import { PrayerAgent } from "./PrayerAgent";
import { FrontDeskAgent } from "./FrontDeskAgent";
import { DiscipleshipAgent } from "./DiscipleshipAgent";
import { MissionsAgent } from "./MissionsAgent";
import { cn } from "@/lib/utils";

export const AGENTS = [
  { id: "prayer", name: "Prayer and care", job: "Sorts requests, flags urgent ones, drafts replies.", Demo: PrayerAgent },
  { id: "desk", name: "Church front desk", job: "Answers questions from your church's pages.", Demo: FrontDeskAgent },
  { id: "discipleship", name: "Discipleship content", job: "Turns sermons into guides and devotionals.", Demo: DiscipleshipAgent },
  { id: "missions", name: "Missions reports", job: "Turns field notes into donor updates.", Demo: MissionsAgent },
] as const;

// The four agents, one at a time, each runnable on sample data.
export function AgentDemos() {
  const [activeId, setActiveId] = useState<(typeof AGENTS)[number]["id"]>(AGENTS[0].id);
  const active = AGENTS.find((a) => a.id === activeId)!;
  const Demo = active.Demo;

  return (
    <div>
      <div className="grid grid-cols-1 lg:grid-cols-[15.5rem_minmax(0,1fr)] gap-5 lg:gap-8">
        <div role="tablist" aria-label="AI agents" className="flex lg:flex-col gap-1.5 overflow-x-auto -mx-5 px-5 lg:mx-0 lg:px-0 pb-1 lg:pb-0">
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
        You choose what it reads · Anything sensitive goes to a person · Every step is logged
      </p>
    </div>
  );
}
