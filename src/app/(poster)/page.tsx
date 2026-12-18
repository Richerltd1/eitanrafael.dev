import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";
import { Character } from "@/components/character";
import { WithFigures } from "@/components/figures";
import { Reveal } from "@/components/reveal";
import { ContactClose, PosterFooter } from "@/components/poster-close";
import { TrackedLink } from "@/components/tracked-link";
import { EMAIL, RESUME } from "@/lib/contact";
import { projects } from "@/lib/projects";
import { shipped } from "@/lib/shipped";

const ROLE = "Forward Deployed & GTM engineer";
const LEAD =
  "I build AI agents and automations that turn leads into meetings and sales, and I keep them running.";
/** The résumé's numbers, nothing else. */
const PROOF = [
  "293 meetings and 86 deals from one WhatsApp sales agent",
  "~340 automations in production at Richer LTD",
];

/** Grouped as on the résumé, so the two never disagree. */
const CAPABILITIES = [
  {
    label: "GTM",
    body: "Lead routing and qualification, AI sales agents, funnel tracking, CRM sync, Meta Pixel, billing with Cardcom",
  },
  {
    label: "Automation",
    body: "Make.com, n8n with JavaScript Code nodes, REST APIs, webhooks, event-driven flows, error alerting",
  },
  {
    label: "AI",
    body: "Agent development, multi-agent systems, voice agents, MCP servers, RAG, agent evaluation, LLM observability with Langfuse, OpenAI, Claude, Claude Code, Gemini, ElevenLabs",
  },
  {
    label: "Engineering",
    body: "JavaScript, TypeScript, SQL, Node.js, Next.js, React, Supabase and PostgreSQL, Vercel, Playwright, Capacitor",
  },
  {
    label: "Platforms",
    body: "Fireberry CRM, WhatsApp Business API (GreenAPI, HookMyApp, Periskope), Airtable, Monday, Base44",
  },
  {
    label: "With clients",
    body: "Discovery, stakeholder management, technical training, consultative sales. Hebrew native, English fluent",
  },
];

const MONO_LABEL =
  "font-geist-mono text-[11px] leading-snug tracking-[0.08em] uppercase";

export default function Home() {
  return (
    <>
      <Reveal />

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:bg-paper focus:px-4 focus:py-2 focus:font-geist-mono focus:text-sm focus:text-ink"
      >
        Skip to content
      </a>

      <div className="relative flex flex-1 flex-col">
        <header className="on-cobalt absolute inset-x-0 top-0 z-30 px-6 py-4 text-paper md:px-10">
          <nav
            aria-label="Page"
            className="flex gap-6 font-geist-mono text-[12px] tracking-[0.08em] uppercase"
          >
            <a href="#systems" className="hover:underline">
              Systems
            </a>
            <TrackedLink
              href={RESUME}
              event="Resume Download"
              data={{ from: "nav" }}
              download
              className="hover:underline"
            >
              Résumé
            </TrackedLink>
            <TrackedLink
              href={`mailto:${EMAIL}`}
              event="Contact Click"
              data={{ channel: "email", from: "nav" }}
              className="hover:underline"
            >
              Email
            </TrackedLink>
          </nav>
        </header>

        <main id="main" className="flex-1">
          {/* The first screen: the name as the poster's headline, the
              Character standing between its two words, and everything a
              recruiter needs to act on in the cream stub below. */}
          <section
            aria-labelledby="hero-h"
            className="flex min-h-svh flex-col"
          >
            <div className="on-cobalt relative flex min-h-[48svh] flex-1 flex-col bg-cobalt pt-12 text-paper">
              <h1
                id="hero-h"
                className="relative z-0 flex flex-col px-6 pt-2 font-gothic text-[clamp(4rem,22vw,9rem)] leading-[0.82] tracking-[0.005em] uppercase md:absolute md:inset-x-0 md:top-[calc(50%+1.5rem)] md:-translate-y-1/2 md:flex-row md:justify-between md:px-10 md:pt-0 md:text-[min(17vw,30svh)]"
              >
                <span className="k-line k-rise">
                  <span>Eitan</span>
                </span>{" "}
                <span className="k-line k-rise">
                  <span className="[--d:110ms]">Rafael</span>
                </span>
              </h1>
              <Character
                id="character"
                priority
                className="k-up absolute right-3 bottom-0 z-10 h-[88%] [--d:420ms] md:right-auto md:left-1/2 md:h-[calc(100%-1.25rem)] md:-translate-x-1/2"
              />
            </div>

            <div className="relative z-20 bg-paper">
              <div className="k-fade grid gap-5 px-6 py-6 [--d:300ms] md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] md:items-start md:gap-10 md:px-10">
                <div>
                  <p
                    id="role-line"
                    className="text-2xl leading-tight font-bold tracking-[-0.015em]"
                  >
                    {ROLE}
                  </p>
                  <p className="mt-2 max-w-[46ch] text-[17px] leading-snug">
                    {LEAD}
                  </p>
                </div>
                <ul className="space-y-1.5 font-geist-mono text-[12.5px] leading-snug md:pt-1.5">
                  {PROOF.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-3 md:flex-col md:items-stretch">
                  <TrackedLink
                    href={`mailto:${EMAIL}`}
                    event="Contact Click"
                    data={{ channel: "email", from: "hero" }}
                    className="inline-flex items-center justify-between gap-3 bg-cobalt px-5 py-3 font-semibold text-paper transition-colors hover:bg-ink"
                  >
                    Email me
                    <ArrowRight aria-hidden className="size-4.5" />
                  </TrackedLink>
                  <TrackedLink
                    href={RESUME}
                    event="Resume Download"
                    data={{ from: "hero" }}
                    download
                    className="inline-flex items-center justify-between gap-3 border-2 border-ink px-5 py-2.5 font-semibold transition-colors hover:bg-ink hover:text-paper"
                  >
                    Download résumé
                    <ArrowDownToLine aria-hidden className="size-4.5" />
                  </TrackedLink>
                </div>
              </div>

              <nav
                aria-label="Systems"
                className="k-fade grid border-t-2 border-ink [--d:420ms] md:grid-cols-[13rem_repeat(3,minmax(0,1fr))]"
              >
                <p
                  className={`${MONO_LABEL} px-6 pt-3 md:px-10 md:py-3 md:pr-4`}
                >
                  Running on this site, on synthetic data
                </p>
                {projects.map((p) => (
                  <Link
                    key={p.slug}
                    href={`/work/${p.slug}`}
                    className="group flex items-start justify-between gap-3 px-6 py-3 transition-colors hover:bg-cobalt hover:text-paper md:border-l-2 md:border-ink md:px-5"
                  >
                    <span>
                      <span className="block leading-tight font-semibold">
                        {p.name}
                      </span>
                      <span className="mt-0.5 block text-sm leading-snug text-ink-soft transition-colors group-hover:text-mist">
                        {p.tagline}
                      </span>
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className="mt-0.5 size-4 shrink-0"
                    />
                  </Link>
                ))}
              </nav>
            </div>
          </section>

          {/* The systems, at poster scale. Each row is the way into its
              case study; the demo is one click further, inside it. */}
          <section
            id="systems"
            aria-labelledby="systems-h"
            className="pt-20 md:pt-28"
          >
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 px-6 pb-10 md:px-10 md:pb-14">
              <h2
                id="systems-h"
                data-reveal
                className="font-gothic text-[clamp(3.5rem,11vw,10rem)] leading-[0.84] uppercase"
              >
                <span className="k-line">
                  <span>Systems I built</span>
                </span>{" "}
                <span className="k-line">
                  <span className="[--d:90ms]">and still run</span>
                </span>
              </h2>
              <p
                data-reveal
                className="k-block max-w-[30ch] text-[17px] leading-snug [--d:200ms] md:pb-3"
              >
                Each one runs in your browser, on synthetic data.
              </p>
            </div>

            <ul className="border-b-2 border-ink">
              {projects.map((project) => (
                <li key={project.slug} data-reveal>
                  <Link
                    href={`/work/${project.slug}`}
                    className="k-block group grid gap-6 border-t-2 border-ink px-6 py-8 transition-colors duration-200 hover:bg-cobalt hover:text-paper md:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)_auto] md:gap-12 md:px-10 md:py-11"
                  >
                    <div>
                      <h3 className="font-gothic text-[clamp(2.75rem,5.6vw,5.25rem)] leading-[0.88] uppercase">
                        {project.name}
                      </h3>
                      <p className="mt-4 max-w-[52ch] text-[17px] leading-snug">
                        {project.summary}
                      </p>
                      <p className="mt-4 font-geist-mono text-[12px] text-ink-soft transition-colors group-hover:text-mist">
                        {project.stack.slice(0, 4).join(" · ")}
                      </p>
                    </div>
                    <dl className="grid grid-cols-2 content-start gap-x-6 gap-y-5 md:pt-2">
                      {project.scale.map((stat) => (
                        <div key={stat.label} className="flex flex-col-reverse justify-end">
                          <dt
                            className={`${MONO_LABEL} mt-1 text-ink-soft transition-colors group-hover:text-mist`}
                          >
                            {stat.label}
                          </dt>
                          <dd className="font-geist-mono text-[22px] leading-tight">
                            {stat.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    <span className="inline-flex items-center gap-2 self-start font-semibold md:pt-2">
                      Open the case study
                      <ArrowRight
                        aria-hidden
                        className="size-4.5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section
            id="shipped"
            aria-labelledby="shipped-h"
            className="px-6 py-20 md:px-10 md:py-28"
          >
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
              <h2
                id="shipped-h"
                data-reveal
                className="font-gothic text-[clamp(3rem,7.5vw,7rem)] leading-[0.86] uppercase"
              >
                <span className="k-line">
                  <span>Also in production</span>
                </span>
              </h2>
              <p
                data-reveal
                className="k-block max-w-[34ch] text-[17px] leading-snug text-ink-soft md:pb-2"
              >
                Work with no demo on this site, at Richer and for clients.
              </p>
            </div>
            <ul className="mt-10 grid gap-[2px] border-y-2 border-ink bg-ink md:grid-cols-2 lg:grid-cols-3">
              {shipped.map((item, i) => (
                <li
                  key={item.name}
                  data-reveal
                  className="bg-paper py-6 md:px-6 md:py-7"
                >
                  <div
                    className="k-block"
                    style={{ "--d": `${(i % 3) * 70}ms` } as React.CSSProperties}
                  >
                    <h3 className="text-xl leading-tight font-semibold tracking-[-0.01em]">
                      {item.name}
                    </h3>
                    <p className={`${MONO_LABEL} mt-1.5 text-ink-soft`}>
                      {item.where}
                    </p>
                    <p className="mt-4 text-[15.5px] leading-relaxed">
                      <WithFigures text={item.body} figures={item.figures} />
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <div className="grid gap-16 border-t-2 border-ink px-6 py-20 md:grid-cols-2 md:gap-16 md:px-10 md:py-28">
            <section aria-labelledby="now-h" data-reveal>
              <h2
                id="now-h"
                className="font-gothic text-[clamp(2.75rem,5vw,4.5rem)] leading-[0.88] uppercase"
              >
                <span className="k-line">
                  <span>Currently</span>
                </span>
              </h2>
              <div className="k-block mt-6 max-w-[58ch] space-y-5 text-[17px] leading-relaxed [--d:120ms]">
                <p>
                  Automation and integration engineer on contract at Richer
                  LTD since March 2026, owning their automation and
                  integration infrastructure end to end: architecture,
                  monitoring and incident response. Graduate of
                  HackerU&apos;s AI Solutions Architect programme.
                </p>
                <p>
                  Before engineering I sold programmes in admissions at Richer
                  College, ran a logistics operation, and co-founded a real
                  estate business in Pittsburgh. The lead-management problems
                  I hit in sales are the ones I now automate, which is why I
                  start every build by watching how people actually work.
                </p>
              </div>
            </section>

            <section aria-labelledby="stack-h" data-reveal>
              <h2
                id="stack-h"
                className="font-gothic text-[clamp(2.75rem,5vw,4.5rem)] leading-[0.88] uppercase"
              >
                <span className="k-line">
                  <span>What I work with</span>
                </span>
              </h2>
              <dl className="k-block mt-6 border-t-2 border-ink [--d:120ms]">
                {CAPABILITIES.map((group) => (
                  <div
                    key={group.label}
                    className="grid gap-1.5 border-b border-ink/30 py-4 sm:grid-cols-[8.5rem_1fr] sm:gap-6"
                  >
                    <dt className={`${MONO_LABEL} pt-1`}>{group.label}</dt>
                    <dd className="text-[15.5px] leading-relaxed">
                      {group.body}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>

          <ContactClose size="home" />
        </main>

        <PosterFooter />
      </div>
    </>
  );
}
