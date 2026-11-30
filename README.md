# eitanrafael.vercel.app

My engineering portfolio — live at **[eitanrafael.vercel.app](https://eitanrafael.vercel.app)**.

The premise: instead of describing the systems I build, the site lets you run
them. Three production systems are reproduced as interactive demos, populated
entirely with synthetic data, embedded in their case studies as same-origin
iframes that boot on click.

## The three systems

| Demo | The real system | Notes |
|---|---|---|
| [`/demo/command-center`](https://eitanrafael.vercel.app/demo/command-center) | Automation health monitoring across Make.com / n8n / Fireberry (~341 automations) | Inferred dependency graph; edges carry their derivation evidence and can be marked incorrect, which recomputes the blast radius |
| [`/demo/agents-hub`](https://eitanrafael.vercel.app/demo/agents-hub) | Multi-agent WhatsApp AI qualifying inbound leads in Hebrew | RTL, per-agent status vocabularies, funnel metrics |
| [`/demo/richertask`](https://eitanrafael.vercel.app/demo/richertask) | Weekly planning board used daily by a college's staff | RTL, drag-and-drop between days with a full keyboard equivalent and `aria-live` announcements |

Every number in the demos is invented. Aggregate figures mirror the real
systems; no row, conversation or record is real. Each demo says so in its
top bar — that badge is a hard constraint, not decoration.

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind v4 · shadcn/ui (Base UI) ·
recharts · @xyflow/react · Playwright.

No database, no environment variables, no external font requests — the whole
site runs from static fixtures, deliberately, so the demos work forever with
zero configuration.

## Tests

```bash
npm run test:e2e          # full suite against a local production build
npx playwright test -c playwright.live.config.ts   # same tests against the deployed site
```

72 end-to-end tests. Beyond the usual route/content coverage they lock in
behaviours that once shipped broken: horizontal-overflow guards on every
route, WCAG-AA contrast computed from the live tokens, focus-visible on
keyboard paths, and the hero portrait's full interaction set (grab, drag
bounds, momentum glide, shake, long-hold, drop-bounce, double-click, and the
five-click face slot machine).

## Decisions

Architecture decisions worth reading before judging any of the code:

- [`docs/adr/0001`](docs/adr/0001-demos-are-routes-in-this-app.md) — the demos
  are routes in this app, not separate deployments
- [`docs/adr/0002`](docs/adr/0002-clients-are-named-publicly.md) — clients are
  named publicly, and why that was a deliberate trade-off
- [`CONTEXT.md`](CONTEXT.md) — the project's vocabulary

The commit history is written to be read — several commits document real
debugging (a dropped `requestAnimationFrame` during hydration, a React
Compiler classification quirk) in enough detail to retrace the investigation.

## Run it

```bash
npm install
npm run dev
```

That's all. There is nothing to configure.
