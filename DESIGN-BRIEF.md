# Design brief: Eitan Rafael, engineering portfolio

**Live:** https://eitanrafael.vercel.app (the previous design, on `main`)
**Redesign branch:** `redesign-poster`
**Stack:** Next.js 16 App Router, Tailwind v4, shadcn/ui on Base UI, Vercel.
**Status:** built on `redesign-poster`, finish-reviewed (verdict: ship), system recorded in `DESIGN.md`; not deployed yet. The decisions are recorded in `docs/adr/0004-poster-redesign.md`; product truth is in `PRODUCT.md`.

---

## Who this is for

Recruiters first, screening for Forward Deployed, Solutions Engineer and automation or AI-agent roles. About 90 seconds, laptop or phone. The page's job is an **email** or a **résumé download**. Hiring managers come second and check the Case studies and Demos.

## Scope

- **Redesigned:** the home page (`/`) and the three Case studies (`/work/{slug}`).
- **Untouched:** the three Demos (`/demo/{slug}`). They keep their product-screen look, their Health colours and their synthetic-data badge.

| System | What it is | Language |
|---|---|---|
| Automations Command Center | Automation health monitoring across Make.com, n8n and Fireberry, with a dependency graph of what breaks downstream | English |
| Richer AI Agents Hub | Multi-agent WhatsApp AI dashboard qualifying inbound leads | Hebrew, RTL |
| RicherTask | Weekly planning board for a college's staff | Hebrew, RTL |

## Direction contract

**THESIS.** A recruiter's poster, not a dashboard: one bold printed sheet that says who Eitan is, shows him, and hands over two actions. It refuses the category default of a dark developer portfolio with a hero, a card grid and a skills cloud.

**OWN-WORLD.** Cream paper ground, cobalt blue as a committed field colour (whole regions, not accents), black type. Big display type with a point of view, a mono voice for small facts, hard edges, no shadows, no gradients, no glass. The pixel Character is the only illustration.

**STORY.** The visitor learns the name, the job and one sentence of proof; sees the Character alive (blinking, breathing, eyes on the cursor); and either emails, downloads the résumé, or opens one of the three Systems to check the work.

**FIRST VIEWPORT.** Name set as the poster's headline, the Character anchored beside or inside it at full height, one role line, one proof sentence with real numbers, and the two actions (email, résumé) above the fold at 1280×720 and on a 390px phone. The three Systems are named at the bottom edge as the way in. Chosen on 2026-12-07 from three mockups: **B, Name wall**. A cobalt sheet carries the name in League Gothic, split by the standing Character (EITAN left, RAFAEL right on desktop; stacked on a phone, with him to the right). A cream stub below holds the role, the lead, the two proof lines in Geist Mono, and the two actions. A thin systems strip closes the first screen, one cell per system, each cell turning cobalt on hover. Body type is Geist, data and labels Geist Mono.

**FORM.** Bold poster, kinetic type. `seed: none (pinned)`. Pinned by Eitan's answers on 2026-12-07: "New look from scratch", "Bold poster", "Cobalt blue + cream", "Anchored and alive", "Kinetic type", "Keep him, new frame".

**FINISH.** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## The Character

- Seven finished faces: neutral (0), grin (1), wink (2), worried (3), wink with OK (4), laugh (5), surprised (6).
- No frame, no label, no card. He stands on the page like a figure on a poster.
- Stays in the first screen. Idle: breathes and blinks. Eyes follow the cursor on fine pointers. Hover: grin.
- Grab-and-fling (fine pointers only) stays as a hidden extra, with the existing face reactions.
- No glide down the page, no mini box, no section-driven face swaps.
- Blink and eye-follow are drawn in code over face 0's pixels, in its own colours. Shown to Eitan before shipping.
- Touch devices: idle blink and breathe only. Reduced motion: completely still.

## Motion

- Kinetic type: big headlines slide and reveal as they enter the viewport.
- Server HTML always ships content visible; motion is added after hydration (ADR 0003).
- `prefers-reduced-motion`: no movement at all.

## Copy

Cut hard. The home page says who, what, one proof sentence and the two actions; everything else lives in the Case studies. Voice stays plain and first person. Numbers come only from the résumé: ~340 production automations at Richer LTD, a learning platform with 4,000+ users, 40+ projects for 25+ businesses through Ethed.

## Hard constraints

- RTL correctness in both Hebrew Demos, with numbers and Latin names still reading left to right.
- Every Demo keeps its synthetic-data badge.
- Demos load on click, never automatically. Below `lg` the iframe becomes an "open in new tab" link.
- Mobile never scrolls sideways.
- Content readable without JavaScript.
- Health colours keep their meaning inside the Demos.
- Interactivity that already works keeps working: tabs, filters, search, row → detail, graph node selection, agent pause and activate, conversation playback, task check-off.

## Deliberate decisions already made

In `docs/adr/`: Demos are routes in this app (0001), clients are named publicly (0002), reveal is progressive enhancement (0003), the poster redesign (0004).

`CONTEXT.md` holds the vocabulary: System, Demo, Case study, Synthetic Data, Engagement, Health, Character.
