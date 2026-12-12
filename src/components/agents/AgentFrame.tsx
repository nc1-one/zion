"use client";

import React, { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Check, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Steps through an agent run. phase is -1 before the first run, i while step i
 * is working, and steps.length once the run is done.
 */
export function useAgentRun(steps: number) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState(-1);
  const stepMs = reduce ? 250 : 1050;

  useEffect(() => {
    if (phase < 0 || phase >= steps) return;
    const timer = window.setTimeout(() => setPhase((p) => p + 1), stepMs);
    return () => window.clearTimeout(timer);
  }, [phase, steps, stepMs]);

  return {
    phase,
    idle: phase < 0,
    running: phase >= 0 && phase < steps,
    done: phase >= steps,
    /** True once step i has finished. */
    finished: (i: number) => phase > i,
    run: () => setPhase(0),
  };
}

/** The light app window every agent demo runs in, with its step tracker. */
export function AgentFrame({
  title,
  where,
  steps,
  phase,
  onRun,
  runLabel = "Run agent",
  doneLabel = "Done. Nothing goes out until a person approves it.",
  children,
}: {
  title: string;
  where: string;
  steps: string[];
  phase: number;
  onRun?: () => void;
  runLabel?: string;
  doneLabel?: string;
  children: React.ReactNode;
}) {
  const idle = phase < 0;
  const done = phase >= steps.length;
  const running = !idle && !done;
  const status = idle ? "" : done ? doneLabel : `Step ${phase + 1} of ${steps.length}: ${steps[phase]}`;

  return (
    <div className="theme-light bg-sheet text-ink rounded-[14px] ring-1 ring-white/10 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 sm:px-5 py-3 border-b border-rule">
        <div className="min-w-0">
          <p className="text-[0.95rem] font-semibold text-ink">{title}</p>
          <p className="text-[0.78rem] text-mist">{where} · Sample data</p>
        </div>
        {onRun && (
          <button
            type="button"
            onClick={onRun}
            disabled={running}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-gold text-on-gold text-[0.85rem] font-semibold enabled:hover:bg-gold-hover enabled:cursor-pointer disabled:opacity-70 transition-colors"
          >
            {done ? <RotateCcw size={15} aria-hidden /> : <Play size={15} aria-hidden />}
            {done ? "Run again" : running ? "Running" : runLabel}
          </button>
        )}
      </div>
      <ol className="flex flex-wrap gap-x-5 gap-y-1.5 px-4 sm:px-5 py-2.5 border-b border-rule bg-paper text-[0.8rem]" aria-label="Agent steps">
        {steps.map((step, i) => {
          const state = phase > i ? "done" : phase === i ? "now" : "todo";
          return (
            <li key={step} className={cn("flex items-center gap-1.5", state === "todo" ? "text-mist" : "text-ink")}>
              <span className="w-3.5 h-3.5 shrink-0 flex items-center justify-center" aria-hidden>
                {state === "done" ? (
                  <Check size={14} strokeWidth={2.5} className="text-good" />
                ) : state === "now" ? (
                  <span className="w-2 h-2 rounded-full bg-gold animate-pulse" />
                ) : (
                  <span className="tabular-nums">{i + 1}</span>
                )}
              </span>
              <span className={cn(state === "now" && "font-medium")}>{step}</span>
              <span className="sr-only">{state === "done" ? "(done)" : state === "now" ? "(working)" : ""}</span>
            </li>
          );
        })}
      </ol>
      <p className="sr-only" aria-live="polite">
        {status}
      </p>
      {children}
      {done && (
        <p className="px-4 sm:px-5 py-2.5 border-t border-rule text-[0.8rem] text-graphite">{doneLabel}</p>
      )}
    </div>
  );
}

/** Approve button for drafts. The demo sends nothing. */
export function ApproveButton({ approved, onApprove, label = "Approve and send" }: { approved: boolean; onApprove: () => void; label?: string }) {
  if (approved) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[0.82rem] font-medium text-good">
        <Check size={14} strokeWidth={2.5} aria-hidden /> Approved. This is a sample, so nothing was sent.
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={onApprove}
      className="inline-flex items-center h-8 px-3.5 rounded-lg bg-ink text-sheet text-[0.82rem] font-semibold hover:bg-ink-soft cursor-pointer transition-colors"
    >
      {label}
    </button>
  );
}
