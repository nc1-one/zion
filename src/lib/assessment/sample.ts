import type { PhasePlan } from "./types";

// The scope the hero shows before a visitor starts: a real estimator run for a
// mid-sized church (AI agents, connected to its tools, in two languages), so
// its timeline and total match what the assessment gives for those answers.
// The total is for Philippines / Asia hours; the sheet scales it by time zone.
export const SAMPLE_SCOPE = {
  title: "Prayer and front desk agents",
  summary: "For a mid-sized church: one agent sorts prayer requests, the other answers visitors in English and Tagalog. Staff approve every reply.",
  brief: ["Local church", "1,000 – 10,000 visitors a month", "Starts in 1–3 months"],
  phases: [
    { key: "discover", name: "Discover & Define", startWeek: 1, weeks: 1 },
    { key: "architect", name: "Architect & Blueprint", startWeek: 2, weeks: 1 },
    { key: "build", name: "Build & Iterate", startWeek: 3, weeks: 5 },
    { key: "test", name: "Test & Refine", startWeek: 8, weeks: 1 },
    { key: "launch", name: "Launch & Sustain", startWeek: 9, weeks: 1 },
  ].map((p) => ({ ...p, objective: "", cost: 0, deliverables: [] })) as PhasePlan[],
  deliverables: ["Prayer and care agent", "Front desk agent", "English and Tagalog", "Website and Messenger connection", "Team training"],
  totalWeeks: 9,
  totalCost: 1000,
};
