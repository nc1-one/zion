"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { AgentFrame, ApproveButton, useAgentRun } from "./AgentFrame";

const STEPS = ["Read the transcript", "Find the main points", "Write the small-group guide", "Write five devotionals", "Translate to Tagalog"];

const POINTS = [
  "“Who is my neighbor?” was a way to limit love. Jesus asks who acted like one.",
  "The priest and the Levite had reasons to pass by. Mercy costs time, money, and safety.",
  "“Go and do likewise”: love shows in what we do this week.",
];

type Guide = { open: [string, string]; read: [string, string]; discuss: [string, string[]]; week: [string, string]; pray: [string, string] };

const GUIDE_EN: Guide = {
  open: ["Open", "Tell about a time a stranger helped you."],
  read: ["Read together", "Luke 10:25–37"],
  discuss: [
    "Discuss",
    [
      "Why do you think the lawyer asked, “Who is my neighbor?”",
      "What reasons might the priest and the Levite have had to pass the wounded man?",
      "The Samaritan gave time and money, and took a risk. Which is hardest for you to give?",
      "Who is “by the road” in your daily life: at work, in your barangay, online?",
    ],
  ],
  week: ["This week", "Pick one person from question 4 and do one concrete thing for them before Saturday."],
  pray: ["Pray", "For the people your group named, one by one."],
};

const GUIDE_TL: Guide = {
  open: ["Pambungad", "Ikuwento ang isang pagkakataong tinulungan ka ng isang estranghero."],
  read: ["Basahin nang sabay-sabay", "Lucas 10:25–37"],
  discuss: [
    "Pag-usapan",
    [
      "Bakit kaya itinanong ng dalubhasa sa Kautusan, “Sino ang aking kapwa?”",
      "Ano kaya ang mga dahilan ng saserdote at ng Levita kung bakit nila nilampasan ang sugatang lalaki?",
      "Nagbigay ang Samaritano ng oras at pera, at hinarap niya ang panganib. Alin dito ang pinakamahirap para sa iyo?",
      "Sino ang “nasa tabi ng daan” sa araw-araw mong buhay: sa trabaho, sa barangay, o online?",
    ],
  ],
  week: ["Ngayong linggo", "Pumili ng isang tao mula sa tanong 4 at gumawa ng isang kongkretong bagay para sa kanya bago mag-Sabado."],
  pray: ["Manalangin", "Ipanalangin ang mga taong nabanggit ng grupo, isa-isa ang pangalan."],
};

const DEVOTIONALS = [
  { day: "Mon", ref: "Luke 10:25–29", title: "A shorter list", text: "The lawyer wanted to know who he could leave out. Whose name would you rather keep off your list?" },
  { day: "Tue", ref: "Luke 10:30–32", title: "Good reasons to pass by", text: "The priest and the Levite were busy and careful. Which reason do you use most to keep walking?" },
  { day: "Wed", ref: "Luke 10:33–35", title: "Mercy costs something", text: "The Samaritan gave time, money, and a promise to come back. What would it cost you to stop this week?" },
  { day: "Thu", ref: "1 John 3:16–18", title: "Love in deed", text: "John says love shows in action, not only in words. Where could you add help to a promise to pray?" },
  { day: "Fri", ref: "Luke 10:36–37", title: "Go and do likewise", text: "Jesus ends with a command, not a definition. Who will you go to before Sunday?" },
];

const OUTPUTS = [
  { id: "guide", label: "Small-group guide", step: 2 },
  { id: "devo", label: "5-day devotional", step: 3 },
  { id: "tagalog", label: "Tagalog guide", step: 4 },
] as const;
type OutputId = (typeof OUTPUTS)[number]["id"];

export function DiscipleshipAgent() {
  const { phase, done, finished, run } = useAgentRun(STEPS.length);
  const [picked, setPicked] = useState<OutputId | null>(null);
  const [approved, setApproved] = useState(false);

  const start = () => {
    setPicked(null);
    setApproved(false);
    run();
  };

  const ready = OUTPUTS.filter((o) => finished(o.step));
  // Show the newest output unless the visitor picked one.
  const active = ready.find((o) => o.id === picked) ?? ready.at(-1);

  return (
    <AgentFrame title="Discipleship content agent" where="Grace Fellowship, Sunday 9:00 AM service" steps={STEPS} phase={phase} onRun={start}>
      <div className="grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="px-4 sm:px-5 py-4 border-b lg:border-b-0 lg:border-r border-rule">
          <p className="text-[0.76rem] font-medium text-mist">Sunday sermon</p>
          <p className="mt-1 text-[1.1rem] font-semibold tracking-[-0.01em] text-ink">Who Is My Neighbor?</p>
          <p className="mt-0.5 text-[0.84rem] text-graphite">Luke 10:25&ndash;37 · Pastor Joel Navarro · 38-minute recording</p>
          <p className="mt-3 text-[0.76rem] font-medium text-mist">From the transcript</p>
          <p className="mt-1 text-[0.86rem] leading-relaxed text-ink-soft">
            &hellip;The lawyer wanted a shorter list. &ldquo;Who is my neighbor?&rdquo; really asks, &ldquo;Who can I leave off?&rdquo; Jesus doesn&rsquo;t answer that question. He tells a story and asks a better one&hellip;
          </p>
          {finished(1) && (
            <>
              <p className="mt-4 text-[0.76rem] font-medium text-mist">Main points the agent found</p>
              <ol className="mt-1.5 space-y-1.5">
                {POINTS.map((p, i) => (
                  <li key={p} className="grid grid-cols-[1.1rem_minmax(0,1fr)] text-[0.86rem] leading-snug text-ink">
                    <span className="tabular-nums text-gold-deep font-semibold">{i + 1}</span>
                    {p}
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>

        <div className="min-w-0 flex flex-col">
          <div role="tablist" aria-label="What the agent wrote" className="flex gap-1 px-4 sm:px-5 pt-3 border-b border-rule overflow-x-auto">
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
              <p className="text-[0.86rem] text-graphite">{phase < 0 ? "Press Run agent to turn this sermon into a small-group guide, five devotionals, and a Tagalog guide." : "Reading the sermon."}</p>
            ) : active.id === "devo" ? (
              <ol className="divide-y divide-rule-soft">
                {DEVOTIONALS.map((d) => (
                  <li key={d.day} className="grid grid-cols-[2.5rem_minmax(0,1fr)] py-2.5 first:pt-0">
                    <span className="text-[0.8rem] font-semibold text-gold-deep">{d.day}</span>
                    <span>
                      <span className="block text-[0.88rem] font-semibold text-ink">
                        {d.title} <span className="font-normal text-mist">· {d.ref}</span>
                      </span>
                      <span className="block mt-0.5 text-[0.85rem] leading-snug text-ink-soft">{d.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <GuideView guide={active.id === "tagalog" ? GUIDE_TL : GUIDE_EN} lang={active.id === "tagalog" ? "tl" : "en"} />
            )}
          </div>
          {done && (
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3 border-t border-rule bg-paper">
              <span className="text-[0.82rem] text-graphite">Ready for Pastor Joel to review</span>
              <ApproveButton approved={approved} onApprove={() => setApproved(true)} label="Approve and share with leaders" />
            </div>
          )}
        </div>
      </div>
    </AgentFrame>
  );
}

function GuideView({ guide, lang }: { guide: Guide; lang: "en" | "tl" }) {
  const row = (label: string, body: React.ReactNode) => (
    <div className="grid sm:grid-cols-[7.5rem_minmax(0,1fr)] gap-x-4 gap-y-0.5 py-2 first:pt-0">
      <span className="text-[0.8rem] font-semibold text-gold-deep">{label}</span>
      <div className="text-[0.87rem] leading-snug text-ink">{body}</div>
    </div>
  );
  return (
    <div lang={lang} className="divide-y divide-rule-soft">
      {row(guide.open[0], guide.open[1])}
      {row(guide.read[0], guide.read[1])}
      {row(
        guide.discuss[0],
        <ol className="space-y-1.5">
          {guide.discuss[1].map((q, i) => (
            <li key={q} className="grid grid-cols-[1.1rem_minmax(0,1fr)]">
              <span className="tabular-nums text-mist">{i + 1}</span>
              {q}
            </li>
          ))}
        </ol>,
      )}
      {row(guide.week[0], guide.week[1])}
      {row(guide.pray[0], guide.pray[1])}
    </div>
  );
}
