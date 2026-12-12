"use client";

import React, { useState } from "react";
import { AlertTriangle, Check, FileSpreadsheet, Image as ImageIcon, Mic, Receipt } from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentFrame, ApproveButton, useAgentRun } from "./AgentFrame";

const STEPS = ["Transcribe the voice note", "Pull numbers from the sheet", "Check facts and photo consent", "Draft the donor update", "Draft the board summary"];

// Sample field data for a made-up feeding program.
const DAYS = [82, 85, 88, 90, 91, 87, 93, 92];
const MEALS = DAYS.reduce((a, b) => a + b, 0);
const FOOD = 18450;
const peso = (n: number) => `₱${n.toLocaleString("en-US")}`;

const NUMBERS: [string, string][] = [
  ["Feeding days", String(DAYS.length)],
  ["Meals served", MEALS.toLocaleString("en-US")],
  ["Average a day", String(Math.round(MEALS / DAYS.length))],
  ["Busiest day", String(Math.max(...DAYS))],
  ["Spent on food", peso(FOOD)],
  ["Per meal", peso(Math.round(FOOD / MEALS))],
];

const CHECKS: { ok: boolean; text: string }[] = [
  { ok: true, text: "“About 90 children” in the voice note matches the sheet (average 89)." },
  { ok: true, text: "8 feeding days in the sheet match every Tuesday and Thursday in November." },
  { ok: false, text: "IMG_2047 shows a child's face, and there's no consent form on file. Left out of public posts." },
  { ok: false, text: "Jomar's illness is health information. Left out of the donor update." },
];

const PHOTOS = ["IMG_2041.jpg", "IMG_2044.jpg", "IMG_2047.jpg", "IMG_2050.jpg"];

const OUTPUTS = [
  { id: "numbers", label: "Numbers", step: 1 },
  { id: "checks", label: "Checks", step: 2 },
  { id: "donors", label: "Donor update", step: 3 },
  { id: "board", label: "Board summary", step: 4 },
] as const;
type OutputId = (typeof OUTPUTS)[number]["id"];

export function MissionsAgent() {
  const { phase, done, finished, run } = useAgentRun(STEPS.length);
  const [picked, setPicked] = useState<OutputId | null>(null);
  const [approved, setApproved] = useState(false);

  const start = () => {
    setPicked(null);
    setApproved(false);
    run();
  };

  const ready = OUTPUTS.filter((o) => finished(o.step));
  const active = ready.find((o) => o.id === picked) ?? ready.at(-1);

  return (
    <AgentFrame title="Missions report agent" where="Purok 3 feeding program, November" steps={STEPS} phase={phase} onRun={start}>
      <div className="grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="px-4 sm:px-5 py-4 border-b lg:border-b-0 lg:border-r border-rule">
          <p className="text-[0.76rem] font-medium text-mist">From the field this month</p>
          <ul className="mt-2 divide-y divide-rule-soft">
            <li className="py-2.5 first:pt-0">
              <FieldItem icon={<Mic size={15} />} title="Voice note from Liza" meta="2:14" />
              {finished(0) && (
                <p lang="fil" className="mt-1.5 pl-6 text-[0.84rem] leading-relaxed text-ink-soft">
                  &ldquo;Update po for November. Tuesday at Thursday pa rin ang feeding sa covered court. Dumadami ang bata, mga 90 na. Nagkasakit si Jomar pero okay na siya. Kulang tayo sa bigas sa December.&rdquo;
                </p>
              )}
            </li>
            <li className="py-2.5">
              <FieldItem icon={<FileSpreadsheet size={15} />} title="Attendance sheet" meta={`${DAYS.length} days`} />
              <p className="mt-1 pl-6 text-[0.8rem] tabular-nums text-graphite">{DAYS.join(" · ")}</p>
            </li>
            <li className="py-2.5">
              <FieldItem icon={<ImageIcon size={15} />} title="Photos" meta={`${PHOTOS.length} files`} />
              <p className="mt-1 pl-6 text-[0.8rem] text-graphite">{PHOTOS.join(" · ")}</p>
            </li>
            <li className="py-2.5">
              <FieldItem icon={<Receipt size={15} />} title="Rice and grocery receipts" meta={peso(FOOD)} />
            </li>
          </ul>
        </div>

        <div className="min-w-0 flex flex-col">
          <div role="tablist" aria-label="What the agent prepared" className="flex gap-1 px-4 sm:px-5 pt-3 border-b border-rule overflow-x-auto">
            {OUTPUTS.map((o) => {
              const on = active?.id === o.id;
              const available = finished(o.step);
              return (
                <button
                  key={o.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  disabled={!available}
                  onClick={() => setPicked(o.id)}
                  className={cn(
                    "shrink-0 px-2.5 pb-2.5 -mb-px border-b-2 text-[0.84rem] transition-colors",
                    on ? "border-gold text-ink font-semibold" : "border-transparent text-graphite enabled:hover:text-ink enabled:cursor-pointer disabled:text-mist/70",
                  )}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
          <div role="tabpanel" className="flex-1 px-4 sm:px-5 py-4 min-h-[17rem]">
            {!active ? (
              <p className="text-[0.86rem] text-graphite">
                {phase < 0 ? "Press Run agent to turn this month's field notes into a donor update and a board summary." : "Listening to the voice note."}
              </p>
            ) : active.id === "numbers" ? (
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4">
                {NUMBERS.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[0.76rem] text-mist">{k}</dt>
                    <dd className="mt-0.5 text-[1.25rem] font-semibold tabular-nums tracking-[-0.01em] text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            ) : active.id === "checks" ? (
              <ul className="space-y-2.5">
                {CHECKS.map((c) => (
                  <li key={c.text} className="grid grid-cols-[1.25rem_minmax(0,1fr)] text-[0.87rem] leading-snug">
                    {c.ok ? <Check size={15} strokeWidth={2.5} className="mt-0.5 text-good" aria-label="Checked" /> : <AlertTriangle size={15} className="mt-0.5 text-warn" aria-label="Flagged" />}
                    <span className="text-ink">{c.text}</span>
                  </li>
                ))}
              </ul>
            ) : active.id === "donors" ? (
              <div className="text-[0.88rem] leading-relaxed text-ink">
                <p className="text-[0.78rem] text-mist">Subject: November at the Purok 3 feeding program</p>
                <p className="mt-2">
                  This month, {MEALS} meals reached about 90 children every Tuesday and Thursday at the Purok 3 covered court. More children come each week, up to {Math.max(...DAYS)} on our busiest day.
                </p>
                <p className="mt-2">
                  Your gifts covered {peso(FOOD)} in rice and groceries, about {peso(Math.round(FOOD / MEALS))} a meal. For December we&rsquo;re short on rice: {peso(6000)} covers the month.
                </p>
                <p className="mt-2">Thank you for standing with these families.</p>
                <p className="mt-2 text-graphite">Liza Reyes, for the outreach team</p>
              </div>
            ) : (
              <div className="text-[0.87rem]">
                <table className="w-full text-left tabular-nums">
                  <thead>
                    <tr className="text-[0.76rem] text-mist">
                      <th className="font-medium pb-1.5">Month</th>
                      <th className="font-medium pb-1.5">Meals</th>
                      <th className="font-medium pb-1.5">Avg a day</th>
                      <th className="font-medium pb-1.5">Food cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-t border-rule text-ink">
                      <td className="py-1.5">November</td>
                      <td>{MEALS}</td>
                      <td>{Math.round(MEALS / DAYS.length)}</td>
                      <td>{peso(FOOD)}</td>
                    </tr>
                  </tbody>
                </table>
                <ul className="mt-3 space-y-1.5 text-ink-soft leading-snug">
                  <li>Attendance rose from {DAYS[0]} to {DAYS.at(-1)} children over the month (+{Math.round(((DAYS.at(-1)! - DAYS[0]) / DAYS[0]) * 100)}%).</li>
                  <li>Need: {peso(6000)} in rice for December.</li>
                  <li>Consent: one photo has no form on file.</li>
                </ul>
              </div>
            )}
          </div>
          {done && (
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3 border-t border-rule bg-paper">
              <span className="text-[0.82rem] text-graphite">Ready for the outreach director to review</span>
              <ApproveButton approved={approved} onApprove={() => setApproved(true)} label="Approve and send to 214 donors" />
            </div>
          )}
        </div>
      </div>
    </AgentFrame>
  );
}

function FieldItem({ icon, title, meta }: { icon: React.ReactNode; title: string; meta: string }) {
  return (
    <p className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center text-[0.88rem]">
      <span className="text-mist" aria-hidden>
        {icon}
      </span>
      <span className="font-medium text-ink">{title}</span>
      <span className="text-[0.78rem] text-mist">{meta}</span>
    </p>
  );
}
