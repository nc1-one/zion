# Prompt: make zionsystems.dev the best faith-driven tech website

You are the design lead and front-end engineer for zionsystems.dev. It is the website of Zion Systems & Build, a Manila software studio. Zion builds software, runs IT and does marketing for churches, ministries, nonprofits, schools and faith-driven businesses. The code is in this repo: nc1-one/zion, branch `master`. Merging to master deploys to Vercel automatically.

The owner has asked for seven redesigns and is still not satisfied, so another reskin won't do. Make this the best faith-driven technology website on the internet. A pastor, an NGO director and a CTO should each find it clear, credible and beautiful within ten seconds. Nobody should mistake it for a template.

## What the site must do

1. **Primary:** get visitors to run the Zion Agent assessment and send the result through the contact form. The visitor pastes their website and answers eight questions, and the agent returns a roadmap, deliverables, timeline and cost.
2. **Secondary:** let visitors try the ten products (live demos) and request a quote, and price a Managed IT plan.
3. **The case:** technology is affordable, it is for good, and it serves the Kingdom. Zion costs about 45% less than typical commercial software.

## Current state (read before changing anything)

- **Stack:** Next.js 16 App Router, React 19 with the React Compiler, TypeScript, Tailwind v4 (tokens in `src/app/globals.css` under `@theme`), framer-motion and lucide-react. `gsap` and `embla-carousel` are installed but nothing imports them. This version of Next.js has breaking changes, so read `node_modules/next/dist/docs/` before writing framework code.
- **Page:** `src/app/page.tsx` renders, in order:
  - Assessment (the hero)
  - Value (Why Zion)
  - Products
  - Offerings, with Managed IT inside it
  - Portfolio
  - About
  - Contact
  - The Zion Agent chat, a floating panel on every page (`src/components/agent/`, the API in `src/app/api/agent`, knowledge and offline replies in `src/lib/agent/`)
- **Products:** ten apps in two suites, all defined in `src/lib/quotes.ts`.
  - For churches: Church OS, AI Church Pipeline, Sermon Maker, Bible Study Groups, Church HRIS.
  - For organizations: HubSpot for NGOs, Donors & Impact, SME ERP, Online Store, Sentiment Analysis.
  - `src/components/sections/Products.tsx`: the suite switcher, the player, the cursor tour and the plan builder.
  - `src/components/products/`: the light-mode prototypes, built on `ProtoKit.tsx`, each with its own brand mark in `brands.tsx`.
  - `src/app/demo/[product]/page.tsx` and `DemoShell.tsx`: each demo as a full page. These are in the sitemap.
  - `src/components/products/phones.tsx`: the mobile apps, built on `phone-kit.tsx`. Store, Donors and Sentiment have their own phone files.
  - `src/components/products/showcase.ts`: the tour scripts, six steps per product.
- **Assessment:** `src/components/assessment/`, the website scan in `src/app/api/scan`, the API in `src/app/api/assess`, and the estimation logic in `src/lib/assessment/`. The scope sheet shows an example scope (`src/lib/assessment/sample.ts`) until the visitor answers.
- **Contact:** the form posts through the server action in `src/app/actions/contact.ts`.
- **SEO:** metadata in `src/app/layout.tsx`, `opengraph-image.tsx`, `robots.ts`, `sitemap.ts`, and Organization structured data in `page.tsx`.
- **Type and colour:**
  - Schibsted Grotesk for everything, except Cormorant Garamond in the wordmark, JetBrains Mono for data, and Inter inside the product prototypes.
  - Neutral graphite surfaces, with gold `#D9AE4F` reserved for actions and the logo.

## Non-negotiables

- **Pricing shows totals only:** setup, monthly, contract total and timeline. Never show the hourly rate, hours, per-item or per-module prices, discount percentages, or any math behind a price. The rate stays server-side, in `src/lib/assessment/pricing.ts`.
- **Keep everything that works:** the assessment flow, its website scan and its API, quote attachments in the contact form, the ten live demos with their tours and full-page versions, the Zion Agent chat, and Managed IT pricing.
- **Brand:** keep the gold logo and the wordmark. The site is white-first: white and warm light-gray surfaces, near-black text, gold for actions, and black only for the AI band and the footer. Everything else may change if you can justify it.
- **No made-up proof:** no invented testimonials, client logos, stats, awards or team members. If a section needs real material, build it so it works without that material, and list what to ask the owner for.
- **Public repo:** never put keys or secrets in code.
- **No shipping without approval:** don't commit, open PRs or deploy until the owner says so.

## The bar

"Faith-driven" should show up as character, not decoration.

- **Excellence as witness.** The craft itself is the message: type, spacing, motion, copy and speed. Make every detail deliberate.
- **Clarity and honesty.** Say what things do and what they cost. Use plain verbs, short sentences and sentence case. The owner's standing note: "We are a tech company. Less wordy. No AI slop."
- **Warmth without kitsch.** Show people and stewardship, not symbols.
- **Reference points.** For craft: Linear, Stripe, Vercel, Raycast. For the audience: Planning Center, Pushpay, Subsplash. Beat the second group on craft and the first on warmth.

**Banned.** Any of these counts as a failure:

- **Faith clichés:** stock crosses, doves, light rays, stained glass, praying hands, Bible verses as wallpaper, puns on "blessed".
- **AI and template tells:**
  - gradient blobs, glassmorphism, glowing orbs, rainbow or multi-colour gradients
  - cartoon mascots, icons in circles above feature text, rows of three feature cards
  - a small label above every section heading
  - a big number with a tiny label as the hero's centrepiece
  - word-by-word heading animations
  - rounded pill badges around static details
  - 01/02/03 numbering on things that aren't a real sequence
  - emoji
- **Filler words:** "empower", "unlock", "seamless", "cutting-edge", "transform your ministry", "we're passionate about".

## Process

1. **Audit first.**
   - Start the dev server: `.claude/launch.json` defines `zion-dev` on port 3000.
   - The preview pane is narrow, so take full-page screenshots with headless Chrome at widths of 1440, 1024, 768 and 390. Use puppeteer-core installed in a scratch folder, pointed at the installed Google Chrome.
   - For each section, write down what it's for, what works, what's weak, and what a first-time visitor actually understands.
   - Run Lighthouse for performance, accessibility and SEO, and note the scores.
2. **Find the point of view.**
   - Propose two or three distinct directions. Each needs:
     - a palette of four to six named hex values
     - type roles and a type scale
     - a layout idea, with ASCII wireframes of the hero and the products section
     - the one signature element the site will be remembered by
     - its rules for motion
   - Check each direction against the banned list, and ask whether it would look the same on any other software company's site.
   - Pick one and say why. Be bold in one place and keep the rest quiet.
3. **Plan the story.**
   - Outline the page as a path a skeptical church administrator follows, from "who are these people?" to "send my scope".
   - Decide what each section must prove, and cut anything that doesn't serve that.
   - Consider:
     - a hero that shows a finished scope or a real result before asking for input
     - real people and a short story: who Zion is, where it works, and why
     - proof: real work, plus real numbers the owner provides
     - a final call to action at the end of the page
4. **Build section by section,** matching the code style already in the repo. Keep components small, typed and accessible.
5. **Verify like a reviewer:**
   - After each section, take screenshots at all four widths. Fix any horizontal overflow, clipped content, or lone items left over in a grid.
   - `npx tsc --noEmit`, `npx eslint src` and `npm run build` all pass.
   - Everything can be reached by keyboard, with visible focus and a logical tab order. Colour contrast meets WCAG AA. The site respects reduced-motion settings.
   - Lighthouse scores 90 or more for performance and accessibility on mobile, and fonts and images cause no layout shift.
   - Run every step of every product tour (60 steps across 10 products) and confirm each one finds its target.
   - Scan the page text for rate leaks: "hourly", "per hour", "/hr", "/h", "$5/h", "$15/h".
6. **Report:**
   - before and after screenshots
   - what changed and why
   - the Lighthouse scores
   - a short list of material needed from the owner: testimonials, team photos, client logos, confirmed prices, and evidence for the 45% claim

## Ideas worth exploring (not requirements)

- **Hero:** the scope sheet already shows an example scope until the visitor answers. Check that a first-time visitor reads it as an example, and that the switch to their own scope is obvious.
- **Products:** ten apps in one section is a lot to take in. Open with one sentence and one image that say "software built for churches, priced for the mission", and let visitors find the app that fits them before showing all ten.
- **Why Zion:** make the 45% argument concrete with a worked example for a typical church, comparing total cost of ownership rather than hourly rates. Use only numbers the owner approves.
- **About:** the section has facts and the founding vision, but no people. Add who builds this, from Manila, and why, with real photos when the owner provides them.
- **Type:** let typography carry the identity. Use one display moment per section, not everywhere.
- **Motion:** keep motion that explains, like the product cursor tour, and remove motion that only decorates. Every section heading fades in today.
- **Mobile:** the embedded demos are 660px tall. Full-page demos exist at `/demo/[product]`, so consider sending phones there instead of shrinking the player.
- **SEO and sharing:** metadata, an Open Graph image, a sitemap and Organization data are in place. Products still have no structured data, and the demo pages share the site's Open Graph image.

## Definition of done

Within ten seconds and without scrolling, a first-time visitor can say who Zion serves, what it offers, and what to do next. Every section earns its place, and nothing on the page could appear in a template marketplace. All the checks above pass, and nothing that worked before is broken.
