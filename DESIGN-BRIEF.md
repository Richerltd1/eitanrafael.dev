# Design brief — Eitan Rafael, engineering portfolio

**Live:** https://portfolio-neon-ten-f44q2cw7ey.vercel.app
**Stack:** Next.js 16 App Router, Tailwind v4, shadcn/ui (on Base UI), deployed on Vercel.
**Status:** shipped and public. This is a redesign pass on a working site, not a greenfield concept.

---

## Who this is for

One reader: a **hiring manager or engineering lead** screening candidates for a **Forward Deployed Engineer / Solutions Engineer** role at a tech company, mostly Israeli hi-tech and AI companies. They have about 90 seconds and they are skimming on a laptop, sometimes a phone.

They are trying to answer one question: *can this person build working software inside a customer's messy real business, talk to that customer, and keep the thing running?*

They are **not** looking for a visual designer, an agency, or a personal brand. Polish should read as engineering precision, not marketing.

## What the site has to prove

Eitan is a career-changer: operations and sales background, now an automation and integration engineer. He has no traditional CS résumé, so the site's whole strategy is **evidence over claims** — you can open his actual systems and click around in them.

That is the central idea and it should survive any redesign: **three real production systems, each one runnable in the browser.**

## Current structure

1. **Home** (`/`) — header, a large type statement, then a "status board" listing the three systems with health dot, summary, stack and two key numbers. Each row links to its case study.
2. **Case study** (`/work/{slug}`) — title, one-line summary, a mono "spec table" (Client / Role / Period / Stack), headline numbers, then prose sections: The problem → *demo embedded here* → What I built → The hard part → Outcome.
3. **Demo** (`/demo/{slug}`) — a working dashboard, embedded in a same-origin iframe on the case study, loaded on click. Breaks out of the prose column to ~1200px because these are dense desktop UIs.

The three systems:

| System | What it is | Language |
|---|---|---|
| Automations Command Center | Automation health monitoring across Make.com / n8n / Fireberry, plus an inferred dependency graph that traces what breaks downstream | English |
| Richer AI Agents Hub | Multi-agent WhatsApp AI dashboard — several AI agents each on its own number, qualifying inbound leads | **Hebrew, RTL** |
| RicherTask | Weekly planning board for a college's staff | **Hebrew, RTL** |

## Current design direction

Deliberate and worth understanding before changing:

- **The palette is borrowed from system health**, because health is how this work is actually judged. Teal `#3fd6a8` healthy, amber `#f5a524` warning, coral `#ff6b5b` fault, on a deep blue-black ink `#0a1014` with card `#111a20`. These are semantic inside the demos, so recolouring them breaks meaning.
- **Type:** Archivo for display and body, IBM Plex Mono for every number, identifier, label and eyebrow, Heebo for Hebrew. The rule "all data is mono" is load-bearing — it is what makes the site feel instrumented rather than marketed.
- **Dark only.** No light mode.
- **Voice:** plain, first-person, complete sentences. Eitan has explicitly rejected copywriter taglines as corny. No "I'm passionate about", no "crafting delightful experiences".

## What needs design work — in priority order

### 1. Hebrew demos are illegible to part of the audience
Two of three demos are Hebrew-only. The Agents Hub conversation transcript is the single most persuasive thing on the site — an AI agent qualifying a lead, handling a price objection without pressuring, then handing off to a human — and a non-Hebrew reader cannot evaluate any of it.

Do not translate the demos; the Hebrew is real and honest. **Design an annotation layer**: an English side rail, callouts, or step markers that name what the agent is doing at each turn ("qualifies budget", "detects a stop signal", "hands off with context"). This turns a language barrier into a demonstration of design judgement. This is the highest-value design problem on the site.

### 2. The hero eats the entire first screen
On a laptop the visitor sees a headline and a paragraph, and the status board — the actual thesis, the thing that says *these are real, click one* — sits below the fold. Rebalance so at least the first system row is visible on load. The statement is good; it does not need that much room.

### 3. KPI surfaces inside the demos are thin
The demos currently show counts and one chart each. They should show what an operator actually watches, and show it well:

- **Command Center** — hours of manual work reclaimed per week, mean time to detect a failure, success-rate trend with a delta, ops spend vs plan, worst offenders by error volume.
- **Agents Hub** — median first-response time (the agent's whole point: humans took hours, it replies in seconds), rep hours saved, cost per booked meeting, containment rate, stage conversion with deltas.
- **RicherTask** — on-time completion rate, tasks rolled over week to week, average age of open tasks, weekly throughput.

Design the *surfaces* — stat tiles, sparklines, trend deltas, small multiples. Two constraints: **every metric is synthetic and must stay labelled as such**, and **not every number should be green**. A dashboard where everything improves reads as fake; at least one metric should be flat or worsening, with the trend indicators telling the truth.

### 4. No route from interest to action
A reader who is convinced has nowhere to go but LinkedIn. There is no CV download and no clear contact moment. Design the ending of the page.

### 5. The three case studies read at one volume
Problem / What I built / The hard part / Outcome are all styled the same weight. "The hard part" is the section that actually demonstrates engineering judgement and it should carry more visual weight than the surrounding prose.

## Hard constraints — do not break these

- **RTL correctness** in both Hebrew demos: sidebar right, text right-aligned, but numbers and Latin names (GPT-4o, Make.com, n8n) must still read left-to-right inside Hebrew text.
- **Every demo keeps its "synthetic data" badge.** `Demo — synthetic data` / `דמו — נתונים סינתטיים`. Non-negotiable: the numbers are invented and the site must never imply otherwise.
- **The click-to-load demo pattern stays.** Demos must not auto-load — three iframes on page load means three cold starts and a page of spinners.
- **Mobile does not get the iframe.** Below `lg` the frame is replaced by an "open in new tab" link, because a dense desktop dashboard crushed into 375px is worse than honest. Mobile must never scroll horizontally.
- **Single column, no light mode, no external fonts beyond the three already loaded.**
- **Health colours keep their meaning** inside the demos.
- Interactivity that already works must keep working: tab switching, filters, search, row → detail panel, dependency-graph node selection with downstream highlighting, agent pause/activate, conversation step-through playback, task check-off.

## Deliberate decisions already made

Recorded in `docs/adr/`:

- **Demos are routes in this app**, not separate deployments — so the iframes are same-origin, one deploy, no CSP negotiation.
- **Clients are named publicly** (Richer LTD, Setton Brothers, StepUp). This was argued against and Eitan chose it deliberately; don't treat it as an oversight.

`CONTEXT.md` holds the project's vocabulary — System, Demo, Case study, Synthetic Data, Engagement, Health. Please use those words.

## Known open items, not design problems

- Vercel auto-subdomain should become a custom domain before heavy sending.
- No GitHub link yet.
- Eitan wants a project count on the résumé; the real figure hasn't been supplied.
