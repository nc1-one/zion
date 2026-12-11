"use client";

import React from "react";
import { SectionHeading } from "@/components/ui/motion";

const ROWS = [
  { label: "Price", them: "Hourly rates and add-ons", us: "One clear total" },
  { label: "Hours", them: "Theirs", us: "Yours: Asia, Australia, US, UK" },
  { label: "Quality", them: "Tested at the end", us: "Tested on every release" },
  { label: "After launch", them: "A ticket queue", us: "The team that built it" },
];


export function Value() {
  return (
    <section id="why" className="py-24 md:py-32 px-5 md:px-10 bg-paper border-y border-rule">
      <div className="max-w-[1240px] mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-14 lg:gap-20 items-start">
        <div>
          <SectionHeading text="Agency-quality work for about 45% less" className="heading-section text-ink" />
          <p className="mt-6 text-[1.1rem] leading-[1.6] text-graphite max-w-[30rem]">
            We&rsquo;re based in Manila, so our costs are lower, and we work your hours in Asia, Australia, the US, or the UK. Every release is tested for accessibility and speed before it goes live.
          </p>
        </div>

        <div role="table" aria-label="Zion compared with a typical agency or commercial product" className="text-[0.95rem]">
          <div role="row" className="grid grid-cols-[5.5rem_1fr_1fr] sm:grid-cols-[7rem_1fr_1fr] gap-x-4 pb-3 text-[0.82rem]">
            <span role="columnheader" />
            <span role="columnheader" className="text-mist">
              Typical agency
            </span>
            <span role="columnheader" className="font-semibold text-gold-bright">
              Zion
            </span>
          </div>
          {ROWS.map((row) => (
            <div
              key={row.label}
              role="row"
              className="grid grid-cols-[5.5rem_1fr_1fr] sm:grid-cols-[7rem_1fr_1fr] gap-x-4 py-4 border-t border-rule"
            >
              <span role="rowheader" className="text-[0.82rem] text-mist pt-0.5">
                {row.label}
              </span>
              <span role="cell" className="text-graphite">
                {row.them}
              </span>
              <span role="cell" className="text-ink font-medium">
                {row.us}
              </span>
            </div>
          ))}

          {/* The bottom line */}
          <div role="row" className="grid grid-cols-[5.5rem_1fr_1fr] sm:grid-cols-[7rem_1fr_1fr] gap-x-4 pt-5 pb-1 border-t border-ink/40 items-center">
            <span role="rowheader" className="text-[0.82rem] text-mist">
              Cost
            </span>
            <span role="cell" className="block">
              <span className="block h-2.5 rounded-sm bg-mist/45" />
            </span>
            <span role="cell" className="flex items-center gap-3">
              <span className="block h-2.5 w-[55%] rounded-sm bg-gold" />
              <span className="text-[0.82rem] font-semibold text-gold-bright whitespace-nowrap">45% less</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
