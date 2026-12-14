"use client";

import { useSyncExternalStore } from "react";

// Links the agent office and the agent demos on the same page: tap an agent
// in the office to try it, or jump from a demo to that agent in the office.

export type DemoId = "prayer" | "desk" | "discipleship" | "missions";
export type OfficeSpot = "coord" | "care" | "desk" | "content" | "reports" | "people";

export const DEMO_OF: Partial<Record<OfficeSpot, DemoId>> = { care: "prayer", desk: "desk", content: "discipleship", reports: "missions" };
export const SPOT_OF: Record<DemoId, OfficeSpot> = { prayer: "care", desk: "desk", discipleship: "content", missions: "reports" };

// What each desk in the office is for, in the words the office card shows.
export const ROLE: Record<OfficeSpot, { name: string; kind: string; job: string }> = {
  coord: { name: "Coordinator", kind: "AI agent", job: "Reads each new item and sends it to the right agent. Urgent ones go straight to a person." },
  care: { name: "Prayer and care", kind: "AI agent", job: "Sorts prayer requests, flags urgent ones, and drafts replies for a pastor to approve." },
  desk: { name: "Front desk", kind: "AI agent", job: "Answers questions from your church's own pages, or passes them to a person." },
  content: { name: "Discipleship", kind: "AI agent", job: "Turns a sermon into a small-group guide, five devotionals, and a Tagalog guide." },
  reports: { name: "Missions reports", kind: "AI agent", job: "Turns field notes into a donor update and a board summary. Checks facts and photo consent first." },
  people: { name: "Your team", kind: "People", job: "Approves what goes out. Nothing is sent without a person, and urgent messages reach them right away." },
};

type State = { demo: DemoId; focus: OfficeSpot | null; n: number };
const START: State = { demo: "prayer", focus: null, n: 0 };
let state = START;
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useAgentPick = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => START,
  );

/** Shows a demo in the demo panel. */
export const pickDemo = (demo: DemoId) => set({ demo });

/** Selects a desk in the office (null closes its card). Each call counts, so the agent waves again. */
export const focusAgent = (focus: OfficeSpot | null) => set({ focus, n: state.n + 1 });

/** Scrolls to the office or the demos, honouring the page's smooth-scroll setting. */
export function scrollToPart(id: "agent-office" | "agent-demos") {
  document.getElementById(id)?.scrollIntoView({ block: "start" });
}
