"use client";

import { motion } from "framer-motion";
import type { PhasePlan } from "@/lib/assessment/types";
import { PHASES } from "@/lib/assessment/types";
import { weeksLabel } from "@/lib/assessment/format";
import { cn } from "@/lib/utils";

const LABELS = "grid-cols-[7.5rem_1fr] sm:grid-cols-[10rem_1fr]";

// A plain Gantt chart: one bar per phase on a week grid.
export function Roadmap({ phases, totalWeeks }: { phases: PhasePlan[]; totalWeeks: number }) {
  const pct = (week: number) => `${((week - 1) / totalWeeks) * 100}%`;
  const tickEvery = totalWeeks <= 12 ? 1 : totalWeeks <= 24 ? 2 : 4;
  const ticks = Array.from({ length: totalWeeks }, (_, i) => i + 1).filter((w) => (w - 1) % tickEvery === 0);

  return (
    <div className={cn("grid gap-x-4", LABELS)}>
      <div className="text-[0.7rem] text-mist self-end pb-1">Week</div>
      <div className="relative h-5 mb-1" aria-hidden>
        {ticks.map((w) => (
          <span key={w} className="absolute text-[0.7rem] tabular-nums text-mist" style={{ left: pct(w) }}>
            {w}
          </span>
        ))}
      </div>

      {phases.map((phase) => {
        const end = phase.startWeek + phase.weeks;
        return (
          <div key={phase.key} className="contents">
            <div className="min-h-11 py-1.5 flex flex-col justify-center min-w-0 border-t border-rule-soft">
              <span className="block text-[0.8rem] font-medium leading-tight text-ink">{phase.name}</span>
              <span className="block mt-0.5 text-[0.7rem] text-mist">{weeksLabel(phase.weeks)}</span>
            </div>
            <div className="relative min-h-11 border-t border-rule-soft">
              {ticks.map((w) => (
                <span key={w} className="absolute inset-y-0 w-px bg-rule-soft" style={{ left: pct(w) }} aria-hidden />
              ))}
              <span
                className="absolute top-1/2 -translate-y-1/2 h-2 rounded-[2px] bg-gold"
                style={{ left: pct(phase.startWeek), width: `${(phase.weeks / totalWeeks) * 100}%` }}
                aria-hidden
              />
              <span className="sr-only">
                {phase.name}: week {phase.startWeek} to week {end - 1}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Empty roadmap shown before the agent has drafted anything.
export function RoadmapPlaceholder({ drafting }: { drafting: boolean }) {
  return (
    <div className={cn("grid gap-x-4", LABELS)}>
      {PHASES.map((p, i) => (
        <div key={p.key} className="contents">
          <div className="min-h-11 py-1.5 flex items-center border-t border-rule-soft">
            <span className="text-[0.8rem] leading-tight text-mist">{p.name}</span>
          </div>
          <div className="relative min-h-11 border-t border-rule-soft">
            <span
              className="absolute top-1/2 h-px border-t border-dashed border-rule"
              style={{ left: `${i * 18}%`, width: `${22 + (i % 2) * 8}%` }}
            />
            {drafting && (
              <motion.span
                className="absolute top-1/2 -translate-y-1/2 h-2 bg-gold/70 rounded-[2px]"
                style={{ left: `${i * 18}%` }}
                initial={{ width: "0%", opacity: 0.9 }}
                animate={{ width: [`0%`, `${22 + (i % 2) * 8}%`], opacity: [0.9, 0.9, 0.25] }}
                transition={{ duration: 1.6, delay: i * 0.3, repeat: Infinity, repeatDelay: 1.2, ease: "easeInOut" }}
              />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
