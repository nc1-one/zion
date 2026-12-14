// What the Zion Agent knows about Zion, built from the same data the page
// uses so it never drifts from what visitors see. Server-only.

import { SERVICES } from "@/lib/assessment/services";
import { WORK_REGIONS } from "@/lib/assessment/questions";
import { DEV_TEAM, EVERY_PLAN, IT_SERVICES, IT_SIZES, IT_TERMS, PRODUCTS } from "@/lib/quotes";

export const SECTIONS = ["assessment", "why", "products", "ai", "offerings", "work", "about", "contact"] as const;

function productsText() {
  return PRODUCTS.map((p) =>
    [
      `- ${p.name} (id "${p.id}"). Problem it solves: ${p.hook} Platforms: ${p.platforms}. Works with: ${p.integrations.join(", ")}.`,
      `  ${p.tiers.label} tiers: ${p.tiers.options.map((o) => `"${o.id}" = ${o.label}`).join("; ")}.`,
      `  Modules: ${p.modules.map((m) => `"${m.id}" = ${m.label}${m.included ? " (always included)" : ""}`).join("; ")}.`,
      p.note ? `  Note: ${p.note}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
  ).join("\n");
}

export function knowledge() {
  return `About Zion
- Zion Systems & Build is a software studio in Manila, Philippines. Tagline: "Software built with excellence, priced for the mission."
- Positioning: AI and technology for the Kingdom. AI agents come first; it also builds software, runs IT, and does marketing for churches, ministries, nonprofits, schools, and faith-driven businesses. One team builds it and supports it after launch.
- Zion serves clients worldwide: it works Manila hours and also covers Australian, American, and UK/European business hours.
- The value: better software for less. Zion costs about 45% less than a typical agency or commercial product, and every release is tested, accessible, and fast before launch. One clear total instead of hourly rates and add-ons; after launch, support comes from the team that built it.
- Trusted by Jesus.Net Philippines, Turn Vertical, HopeBegins, eSTAR Foundation, and Glassbox PH.
- Contact: support@zionsystems.dev, +63 908 890 1896. The team replies within one business day.
- Founding vision: "Remove the technical barriers that hinder Kingdom-focused organizations from reaching their full potential. We build the frameworks so you can focus on the fruit."

How projects run
- The free Zion Agent assessment on the page (website + eight questions) drafts a roadmap, deliverables, timeline, and estimated investment in about three minutes. The visitor can send it to the team from the contact form.
- Every project runs through five phases: Discover & Define, Architect & Blueprint, Build & Iterate, Test & Refine, Launch & Sustain.
- Every estimate is confirmed by a person after a discovery call.

Services
${SERVICES.map((s) => `- ${s.title}: ${s.desc} Includes ${s.includes.join(", ")}.`).join("\n")}

AI agents for the Kingdom (section "ai", Zion's main offering after the free scope)
- Zion builds AI agents for churches, ministries, and nonprofits on Claude by Anthropic. Agents work together: a coordinator routes each item to the right agent, agents hand off to each other, and anything sensitive goes to a person. The section shows this as a live 3D "agent office" branded Zion Systems & Build: the agents walk work over to each other and to the church's team, and visitors can tap an agent to try it or drag one to move it.
- The full page is zionsystems.dev/ai (Agentic AI for the Kingdom): how agents work, where they help (churches, missions, schools, nonprofits, businesses), guardrails, how we build one, and FAQs.
- Four agents can be tried on the page with sample data: Prayer and care (sorts prayer requests, flags urgent ones for the pastor on call, drafts replies), Front desk (answers members and visitors only from the church's own pages and passes the rest to a person), Discipleship (turns a sermon into a small-group guide, five devotionals, and a Tagalog translation), and Missions reports (turns field notes into donor updates and board reports, and checks facts and photo consent).
- How an agent project runs: find the repeat work, set guardrails on what it reads and what a person approves, build on Claude, test on real work, then train the team and support it.
- To price an AI agent, start the assessment and choose "AI agents and automation".

The Zion Suite: ten ready-made apps in two suites, church and NGO/business (each has a live demo on the page; every plan includes ${EVERY_PLAN.join(", ").toLowerCase()})
${productsText()}

Managed IT (a monthly plan; Zion becomes their IT team, and their dev team when needed)
- Team sizes: ${IT_SIZES.map((s) => `"${s.id}" = ${s.label} people`).join("; ")}.
- Services: ${IT_SERVICES.map((s) => `"${s.id}" = ${s.label}`).join("; ")}.
- Developers as needed: ${DEV_TEAM.map((d) => `"${d.id}" = ${d.label}${d.detail ? ` (${d.detail})` : ""}`).join("; ")}.
- Contracts: ${IT_TERMS.map((t) => `"${t.id}" = ${t.label}`).join("; ")}. Longer terms cost less per month.

Time zones for pricing (pass the id to the estimate tools)
${WORK_REGIONS.map((r) => `- "${r.id}" = ${r.label}`).join("\n")}`;
}
