"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { LayoutGroup, MotionConfig, motion, useInView } from "framer-motion";
import { AlertTriangle, Bot, Check, ChevronRight, Inbox, Pause, Play, Users, Waypoints } from "lucide-react";
import { cn } from "@/lib/utils";
import { AGENT_DESKS, LOOP, SPOT_NAMES, STEP_MS, activity, clock, snapshot, type Live, type Spot } from "./office/schedule";

// Reduced-motion preference, read so the server render and hydration agree.
const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduce = (onChange: () => void) => {
  const media = window.matchMedia(REDUCE);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};
const useReduceMotion = () =>
  useSyncExternalStore(
    subscribeReduce,
    () => window.matchMedia(REDUCE).matches,
    () => false,
  );


// 3D needs WebGL. Checked once, in the browser only, so the server render and hydration agree.
let webgl: boolean | undefined;
const hasWebGL = () => {
  if (webgl === undefined) {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
      webgl = !!gl;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webgl = false;
    }
  }
  return webgl;
};
const never = () => () => {};
const useWebGL = () => useSyncExternalStore(never, hasWebGL, () => null);

const OfficeScene = dynamic(() => import("./office/OfficeScene"), { ssr: false, loading: () => <Loading /> });

function Loading() {
  return <p className="absolute inset-0 grid place-items-center text-[0.8rem] text-mist">Loading the office</p>;
}

export function AgentOffice({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-10% 0px" });
  // Load the 3D office a little before it scrolls into view, then keep it.
  const near = useInView(ref, { margin: "600px 0px", once: true });
  const webgl = useWebGL();
  const reduce = useReduceMotion();
  const [tick, setTick] = useState(0);
  // Plays on its own unless the visitor prefers less motion or pauses it.
  const [choice, setChoice] = useState<boolean | null>(null);
  const playing = choice ?? !reduce;

  useEffect(() => {
    if (!playing || !inView) return;
    const id = window.setInterval(() => setTick((t) => (t + 1) % LOOP), STEP_MS);
    return () => window.clearInterval(id);
  }, [playing, inView]);

  const live = snapshot(tick);
  const at = (spot: Spot) => live.filter((l) => l.step.at === spot);
  const log = activity(tick, 4);

  const stages: { label: string; count: number }[] = [
    { label: "Inbox", count: at("inbox").length },
    { label: "Coordinator", count: at("coord").length },
    { label: "Agents", count: AGENT_DESKS.reduce((n, d) => n + at(d.id).length, 0) },
    { label: "Your team", count: at("people").length },
    { label: "Done", count: at("out").length },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={ref}
        role="region"
        aria-label="Agent office, a sample of AI agents working together"
        className={cn("theme-light bg-sheet text-ink rounded-[14px] ring-1 ring-white/10 overflow-hidden", className)}
      >
        <div className="flex items-center justify-between gap-4 px-4 sm:px-5 py-3.5 border-b border-rule">
          <div className="min-w-0">
            <p className="text-[0.95rem] font-semibold">Agent office</p>
            <p className="text-[0.78rem] text-mist">Grace Fellowship · Sample data</p>
          </div>
          <button
            type="button"
            onClick={() => setChoice(!playing)}
            className="shrink-0 inline-flex items-center gap-1.5 h-9 px-3 rounded-lg ring-1 ring-rule text-[0.82rem] font-medium text-ink-soft hover:ring-mist transition-shadow cursor-pointer"
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? "Pause" : "Play"}
          </button>
        </div>

        {/* The pipeline, with live counts */}
        <ol aria-label="Pipeline" className="flex items-center gap-1 overflow-x-auto px-4 sm:px-5 py-2.5 bg-paper border-b border-rule">
          {stages.map((s, i) => (
            <li key={s.label} className="flex items-center gap-1 shrink-0">
              {i > 0 && <ChevronRight size={14} className="text-mist" aria-hidden />}
              <span className="inline-flex items-center gap-1.5 text-[0.78rem] text-graphite">
                {s.label}
                <span className={cn("tabular-nums font-semibold", s.count > 0 ? "text-ink" : "text-mist")}>{s.count}</span>
              </span>
            </li>
          ))}
        </ol>

        {webgl === false ? (
          <FlatBoard live={live} tick={tick} playing={playing} />
        ) : (
          <div className="relative h-[360px] sm:h-[420px] lg:h-[520px] bg-paper cursor-grab active:cursor-grabbing" aria-hidden="true">
            {webgl && near ? <OfficeScene tick={tick} playing={playing} active={inView} reduce={reduce} /> : <Loading />}
            <p className="pointer-events-none absolute left-3 sm:left-4 bottom-2.5 text-[0.72rem] text-mist">
              <span className="pointer-coarse:hidden">Drag to look around</span>
              <span className="hidden pointer-coarse:inline">Swipe sideways to look around</span>
            </p>
          </div>
        )}


        <div className="px-4 sm:px-5 py-3 border-t border-rule">
          <p className="text-[0.75rem] font-medium text-mist">Handoffs</p>
          <ol className="mt-1.5 space-y-1 min-h-[5.5rem]">
            {log.map((e) => (
              <li key={e.key} className="grid grid-cols-[2.6rem_minmax(0,1fr)] gap-2 text-[0.78rem] leading-snug">
                <span className="text-mist">{clock(e.at)}</span>
                <span className="text-graphite">
                  <span className="text-ink">{SPOT_NAMES[e.from]}</span> → <span className="text-ink">{SPOT_NAMES[e.to]}</span> · {e.task.label}, {e.task.who}
                </span>
              </li>
            ))}
            {log.length === 0 && <li className="text-[0.78rem] text-mist">Work starts arriving at 9:30.</li>}
          </ol>
        </div>
      </div>
    </MotionConfig>
  );
}

// The same office as a flat board, for browsers without 3D.
function FlatBoard({ live, tick, playing }: { live: Live[]; tick: number; playing: boolean }) {
  const at = (spot: Spot) => live.filter((l) => l.step.at === spot);
  const working = (spot: Spot) => at(spot).length > 0;
  const chip = (l: Live) => <Chip key={l.task.id} live={l} tick={tick} playing={playing} />;
  return (
    <LayoutGroup id="agent-office">
          <div className="grid grid-cols-2 lg:grid-cols-[10.5rem_11rem_minmax(0,1fr)_13rem] gap-2 sm:gap-3 p-2 sm:p-4 bg-paper">
            <Desk icon={<Inbox size={14} />} name="Inbox" role="Forms, Messenger, uploads" busy={false} items={at("inbox").map(chip)} empty="Empty" />
            <Desk
              icon={<Waypoints size={14} />}
              name="Coordinator"
              role="Picks who does it"
              busy={working("coord")}
              urgent={at("coord").some((l) => l.task.urgent)}
              items={at("coord").map(chip)}
              empty="Waiting"
            />

            <div className="col-span-2 lg:col-span-1 grid grid-cols-2 gap-2 sm:gap-3 content-start min-w-0">
              {AGENT_DESKS.map((d) => (
                <Desk key={d.id} icon={<Bot size={14} />} name={d.name} role={d.role} busy={working(d.id)} items={at(d.id).map(chip)} empty="Idle" />
              ))}
            </div>

            <div className="col-span-2 lg:col-span-1 grid grid-cols-2 lg:grid-cols-1 gap-2 sm:gap-3 content-start min-w-0">
              <Desk
                icon={<Users size={14} />}
                name="Your team"
                role="Approves what goes out"
                busy={working("people")}
                urgent={at("people").some((l) => l.task.urgent)}
                items={at("people").map(chip)}
                empty="Nothing to approve"
              />
              <Desk
                icon={<Check size={14} className="text-good" />}
                name="Done"
                role="Sent, shared, or answered"
                busy={false}
                items={at("out")
                  .sort((a, b) => b.since - a.since)
                  .slice(0, 3)
                  .map(chip)}
                empty="Nothing yet"
              />
            </div>
          </div>
    </LayoutGroup>
  );
}

function Desk({
  icon,
  name,
  role,
  busy,
  urgent,
  items,
  empty,
}: {
  icon: React.ReactNode;
  name: string;
  role: string;
  busy: boolean;
  urgent?: boolean;
  items: React.ReactNode[];
  empty: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl bg-sheet ring-1 p-2.5 sm:p-3 min-w-0 transition-shadow duration-300",
        urgent ? "ring-danger/60" : busy ? "ring-gold/70" : "ring-rule",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-[0.85rem] font-semibold text-ink min-w-0">
          <span className={cn("shrink-0", busy ? "text-gold-deep" : "text-mist")}>{icon}</span>
          <span className="truncate">{name}</span>
        </p>
        <span className={cn("hidden sm:inline shrink-0 text-[0.7rem]", busy ? "text-gold-deep font-medium" : "text-mist")}>{busy ? "Working" : ""}</span>
      </div>
      <p className="text-[0.74rem] leading-snug text-mist">{role}</p>
      <ul className="mt-2 space-y-1.5 min-h-[2.75rem]">
        {items.length > 0 ? items : <li className="py-1.5 text-[0.75rem] text-mist">{empty}</li>}
      </ul>
    </div>
  );
}

function Chip({ live, tick, playing }: { live: Live; tick: number; playing: boolean }) {
  const { task, step } = live;
  const done = step.at === "out";
  const progress = done || step.ticks <= 1 ? null : Math.min(1, (tick - live.since + 1) / step.ticks);
  return (
    <motion.li
      layoutId={`office-${task.id}`}
      transition={{ type: "spring", stiffness: 360, damping: 34 }}
      className={cn("rounded-lg px-2 sm:px-2.5 py-1.5 ring-1", task.urgent ? "bg-danger-wash ring-danger/30" : "bg-paper ring-rule")}
    >
      <p className={cn("flex items-start gap-1.5 text-[0.78rem] leading-snug font-medium", task.urgent ? "text-danger" : "text-ink")}>
        {task.urgent && <AlertTriangle size={12} className="shrink-0 mt-0.5" aria-hidden />}
        <span>{task.label}</span>
      </p>
      <p className="mt-0.5 text-[0.72rem] leading-snug text-graphite">
        {task.who} · {step.note}
      </p>
      {progress !== null && (
        <span className="mt-1.5 block h-[3px] rounded-full bg-rule overflow-hidden" aria-hidden>
          <motion.span
            className="block h-full bg-gold origin-left"
            initial={false}
            animate={{ scaleX: progress }}
            transition={{ duration: playing ? STEP_MS / 1000 : 0, ease: "linear" }}
          />
        </span>
      )}
    </motion.li>
  );
}
