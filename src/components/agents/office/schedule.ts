// A scripted day in a church's agent office: work arrives, the coordinator
// routes it, agents do it and hand off to each other, and people approve
// what goes out. Sample data only; nothing here calls an AI. Shared by the
// 3D office and the flat board it falls back to.

export const STEP_MS = 1800;
export const LOOP = 25;

export type Spot = "inbox" | "coord" | "care" | "desk" | "content" | "reports" | "people" | "out";
export type Step = { at: Spot; note: string; ticks: number };
export type Task = { id: string; label: string; who: string; start: number; urgent?: boolean; steps: Step[] };

const task = (id: string, label: string, who: string, start: number, route: string, steps: Step[], urgent?: boolean): Task => ({
  id,
  label,
  who,
  start,
  urgent,
  steps: [{ at: "inbox", note: "New", ticks: 1 }, { at: "coord", note: route, ticks: 1 }, ...steps],
});

export const TASKS: Task[] = [
  task("prayer", "Prayer request", "Grace M.", 0, "Health need. To care.", [
    { at: "care", note: "Drafting a reply", ticks: 2 },
    { at: "people", note: "Pastor Joel approves", ticks: 2 },
    { at: "out", note: "Reply sent", ticks: 0 },
  ]),
  task("visit", "Service times?", "Visitor", 1, "Question. To front desk.", [
    { at: "desk", note: "Found on Visit us page", ticks: 2 },
    { at: "out", note: "Answered: 9 and 11 AM", ticks: 0 },
  ]),
  task("sermon", "Sunday sermon", "Luke 10", 2, "Sermon. To discipleship.", [
    { at: "content", note: "Guide, devotionals, Tagalog", ticks: 4 },
    { at: "people", note: "Pastor Joel reviews", ticks: 2 },
    { at: "out", note: "Shared with leaders", ticks: 0 },
  ]),
  task("field", "Field notes", "Liza, Purok 3", 3, "Report. To missions.", [
    { at: "reports", note: "Numbers checked. 1 photo left out.", ticks: 4 },
    { at: "people", note: "Director approves", ticks: 2 },
    { at: "out", note: "Sent to 214 donors", ticks: 0 },
  ]),
  task("pray-with-me", "Can someone pray with me?", "Messenger", 5, "Question. To front desk.", [
    { at: "desk", note: "Needs care. Hands off.", ticks: 1 },
    { at: "care", note: "Logged for the care team", ticks: 2 },
    { at: "people", note: "Care team calls back", ticks: 2 },
    { at: "out", note: "Call booked", ticks: 0 },
  ]),
  task("hospital", "Open on Dec 26?", "Member", 7, "Question. To front desk.", [
    { at: "desk", note: "Not on our pages. Won't guess.", ticks: 2 },
    { at: "people", note: "Office answers", ticks: 1 },
    { at: "out", note: "Office replied", ticks: 0 },
  ]),
  task(
    "urgent",
    "\u201cI don't see the point\u201d",
    "Anonymous",
    9,
    "Urgent. Alert a person.",
    [
      { at: "people", note: "Pastor on call phones", ticks: 3 },
      { at: "out", note: "Reached. No auto-reply.", ticks: 0 },
    ],
    true,
  ),
  task("youth", "Youth devotional", "Pastor Ana", 11, "Content. To discipleship.", [
    { at: "content", note: "Ages 13 to 17, five days", ticks: 3 },
    { at: "people", note: "Pastor Ana reviews", ticks: 2 },
    { at: "out", note: "Posted to youth chat", ticks: 0 },
  ]),
  task("board", "Board report", "Finance sheet", 13, "Report. To missions.", [
    { at: "reports", note: "Totals and highlights", ticks: 3 },
    { at: "people", note: "Board chair approves", ticks: 2 },
    { at: "out", note: "Sent to the board", ticks: 0 },
  ]),
  task("praise", "Praise report", "Joy A.", 15, "Praise. To care.", [
    { at: "care", note: "Asks Joy before sharing", ticks: 2 },
    { at: "people", note: "Pastor Joel approves", ticks: 1 },
    { at: "out", note: "Shared on Sunday", ticks: 0 },
  ]),
  task("kids", "Anything for kids?", "New family", 17, "Question. To front desk.", [
    { at: "desk", note: "Found on Kids page", ticks: 2 },
    { at: "out", note: "Answered", ticks: 0 },
  ]),
];

export const AGENT_DESKS = [
  { id: "care", name: "Prayer and care", role: "Sorts, drafts replies" },
  { id: "desk", name: "Front desk", role: "Answers from your pages" },
  { id: "content", name: "Discipleship", role: "Sermons into guides" },
  { id: "reports", name: "Missions reports", role: "Notes into updates" },
] as const;

export const SPOT_NAMES: Record<Spot, string> = {
  inbox: "Inbox",
  coord: "Coordinator",
  care: "Prayer and care",
  desk: "Front desk",
  content: "Discipleship",
  reports: "Missions reports",
  people: "Your team",
  out: "Done",
};

export type Live = { task: Task; step: Step; index: number; since: number };

// Where every task is at tick t, and when it got there.
export function snapshot(t: number): Live[] {
  const live: Live[] = [];
  for (const task of TASKS) {
    if (t < task.start) continue;
    let at = task.start;
    for (let i = 0; i < task.steps.length; i++) {
      const step = task.steps[i];
      const last = i === task.steps.length - 1;
      if (last || t < at + step.ticks) {
        live.push({ task, step, index: i, since: at });
        break;
      }
      at += step.ticks;
    }
  }
  return live;
}

// The latest handoffs, newest first.
export function activity(t: number, count: number) {
  const events: { at: number; key: string; from: Spot; to: Spot; task: Task }[] = [];
  for (const task of TASKS) {
    let at = task.start;
    for (let i = 0; i < task.steps.length; i++) {
      if (at > t) break;
      if (i > 0) events.push({ at, key: `${task.id}-${i}`, from: task.steps[i - 1].at, to: task.steps[i].at, task });
      at += task.steps[i].ticks;
    }
  }
  return events.sort((a, b) => b.at - a.at).slice(0, count);
}

export const clock = (tick: number) => `9:${String(30 + tick).padStart(2, "0")}`;
