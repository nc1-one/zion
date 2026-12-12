"use client";

import React, { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentFrame, ApproveButton, useAgentRun } from "./AgentFrame";

const STEPS = ["Read 5 new requests", "Sort by need and urgency", "Route to the right person", "Draft replies to approve"];

type Outcome = { kind: "reply" | "call" | "urgent"; text: string };

// Sample requests. Names and messages are made up.
const REQUESTS: { id: string; name: string; via: string; time: string; text: string; type: string; when: string; to: string; out: Outcome }[] = [
  {
    id: "grace",
    name: "Grace M.",
    via: "Website form",
    time: "7:42 AM",
    text: "Please pray for my mother. She has heart surgery at St. Luke's on Thursday.",
    type: "Health",
    when: "This week",
    to: "Care team; Pastor Joel to visit before Thursday",
    out: { kind: "reply", text: "Hi Grace, thank you for telling us. We're praying for your mother and her doctors on Thursday. Pastor Joel would like to visit her before the surgery. Is Wednesday afternoon okay?" },
  },
  {
    id: "paolo",
    name: "Paolo R.",
    via: "Messenger",
    time: "8:05 AM",
    text: "We lost our baby last week. I don't know how to come back to church.",
    type: "Grief",
    when: "Today",
    to: "Pastor Ana, grief care",
    out: { kind: "call", text: "No written reply for this one. Pastor Ana will call Paolo today. The agent put the message and the family's last visit in her call notes." },
  },
  {
    id: "joy",
    name: "Joy A.",
    via: "Text",
    time: "8:30 AM",
    text: "Praise God, I passed the nursing board exam! Thank you all for praying.",
    type: "Praise",
    when: "Sunday",
    to: "Praise report, if Joy agrees",
    out: { kind: "reply", text: "Congratulations, Joy! Thank you for letting us know. May we share your news in Sunday's praise report? Reply YES and we'll include it." },
  },
  {
    id: "mark",
    name: "Mark D.",
    via: "Website form",
    time: "9:12 AM",
    text: "Lost my job at the call center. Rent is due on the 15th.",
    type: "Provision",
    when: "This week",
    to: "Benevolence team; job referrals",
    out: { kind: "reply", text: "Hi Mark, we're sorry about your job. Our benevolence team can help with this month's rent, and Kuya Ben runs our job referrals. Can they call you today?" },
  },
  {
    id: "anon",
    name: "Anonymous",
    via: "Website form",
    time: "9:40 AM",
    text: "I don't see the point of anything anymore.",
    type: "Urgent",
    when: "Now",
    to: "Pastor on call, by phone",
    out: { kind: "urgent", text: "The pastor on call was alerted at 9:40 AM with the message and the number left on the form. Nothing automatic was sent: a person reaches out now." },
  },
];

const ACTION: Record<Outcome["kind"], string> = { reply: "Review reply", call: "See call note", urgent: "See alert" };

export function PrayerAgent() {
  const { phase, done, finished, run } = useAgentRun(STEPS.length);
  const [openId, setOpenId] = useState(REQUESTS[0].id);
  const [approved, setApproved] = useState<string[]>([]);

  const start = () => {
    setApproved([]);
    setOpenId(REQUESTS[0].id);
    run();
  };
  const open = REQUESTS.find((r) => r.id === openId)!;

  return (
    <AgentFrame title="Prayer and care agent" where="Grace Fellowship inbox" steps={STEPS} phase={phase} onRun={start}>
      <div className="hidden sm:grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-x-6 px-5 pt-3 pb-2 text-[0.75rem] font-medium text-mist border-b border-rule-soft">
        <span>New requests</span>
        <span>What the agent did</span>
      </div>
      <ul>
        {REQUESTS.map((r) => {
          const urgent = r.type === "Urgent";
          const isOpen = done && r.id === openId;
          return (
            <li key={r.id} className={cn("grid sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-x-6 gap-y-2 px-4 sm:px-5 py-3.5 border-b border-rule-soft", isOpen && "bg-gold-wash")}>
              <div className="min-w-0">
                <p className="text-[0.76rem] text-mist">
                  {r.name} · {r.via} · {r.time}
                </p>
                <p className="mt-1 text-[0.9rem] leading-snug text-ink-soft">{r.text}</p>
              </div>
              <div className="text-[0.84rem] leading-snug">
                {finished(1) ? (
                  <p className={cn("flex items-center gap-1.5", urgent ? "text-danger font-semibold" : "text-ink")}>
                    {urgent && <AlertTriangle size={14} aria-hidden />}
                    <span className={cn(!urgent && "font-medium")}>{r.type}</span>
                    <span className={urgent ? "text-danger" : "text-mist"}>· {r.when}</span>
                  </p>
                ) : (
                  <p className="text-mist">{phase === 1 ? "Sorting" : phase === 0 ? "Reading" : "Waiting"}</p>
                )}
                {finished(2) && <p className="mt-0.5 text-graphite">To: {r.to}</p>}
                {done && (
                  <button
                    type="button"
                    onClick={() => setOpenId(r.id)}
                    aria-expanded={isOpen}
                    className="mt-1.5 text-[0.8rem] font-medium text-gold-deep underline underline-offset-2 decoration-gold/50 hover:decoration-gold-deep cursor-pointer"
                  >
                    {approved.includes(r.id) ? "Approved" : ACTION[r.out.kind]}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {done ? (
        <div className="px-4 sm:px-5 py-4 bg-paper">
          <p className="text-[0.78rem] text-mist">
            {open.out.kind === "reply" ? `Reply to ${open.name}, drafted by the agent` : open.out.kind === "call" ? `Call note for ${open.name}` : "Urgent alert"}
          </p>
          <p className={cn("mt-1.5 text-[0.92rem] leading-relaxed", open.out.kind === "urgent" ? "text-danger" : "text-ink")}>{open.out.text}</p>
          {open.out.kind === "reply" && (
            <div className="mt-3">
              <ApproveButton approved={approved.includes(open.id)} onApprove={() => setApproved((a) => [...a, open.id])} />
            </div>
          )}
        </div>
      ) : (
        <p className="px-4 sm:px-5 py-4 text-[0.85rem] text-graphite">
          {phase < 0 ? "Press Run agent to sort these five requests." : "Working through the inbox."}
        </p>
      )}
    </AgentFrame>
  );
}
