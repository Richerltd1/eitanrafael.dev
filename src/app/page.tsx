import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HeroPortrait } from "@/components/hero-portrait";
import { Reveal } from "@/components/reveal";
import { TrackedLink } from "@/components/tracked-link";
import { projects } from "@/lib/projects";

const EMAIL = "ethedoss@gmail.com";
const LINKEDIN = "https://linkedin.com/in/eitanrafaelo";
const GITHUB = "https://github.com/Richerltd1/eitanrafael.dev";
/** Served from /public; build_resume_pdf.py re-syncs it on every rebuild. */
const RESUME = "/Eitan-Rafael-Resume.pdf";

/** Scroll-reveal classes. Inverted from the handoff on purpose: the hidden
 *  state only exists while JS stamps `data-hidden`, so content shipped by the
 *  server is always visible — no JS, no observer, no problem (ADR 0003). */
const REVEAL =
  "transition-all duration-700 ease-out data-hidden:opacity-0 data-hidden:translate-y-4 motion-reduce:transition-none";

/** One mark for all four — the alternating "×" read as a delete icon.
 *  Agents lead, matching the resume's title line. */
const DISCIPLINES = ["AI agents", "Automation", "Integration", "Engineer"];

const CAPABILITIES = [
  {
    label: "Integrations & automation",
    body: "REST APIs, webhooks, event-driven flows, Make.com, n8n (self-hosted), WhatsApp Business API, Fireberry CRM",
  },
  {
    label: "AI",
    body: "Agent development, LangChain, prompt engineering, RAG, Langfuse, AI security / Zero Trust",
  },
  {
    label: "Engineering",
    body: "TypeScript, Next.js, React, Node.js, Supabase, PostgreSQL, Vercel",
  },
];

/** The five stages a lead passes through — the shape of the work itself. */
const PIPELINE = ["lead in", "webhook", "crm", "ai agent", "human"];

export default function Home() {
  return (
    /* overflow-x-clip: the portrait card is deliberately parked in the right
       gutter with a negative margin when collapsed, which otherwise adds ~118px
       of sideways scroll. `clip` rather than `hidden` so no scroll container is
       created and the fixed aurora keeps behaving. */
    <div
      className="min-h-screen overflow-x-clip bg-ink-950 font-display text-fg"
      style={{
        backgroundImage: "linear-gradient(180deg, #0F131B 0%, #090C10 520px)",
        backgroundRepeat: "no-repeat",
      }}
    >
      <Reveal />

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-brand focus:px-4 focus:py-2 focus:font-mono focus:text-sm focus:text-ink-950"
      >
        Skip to content
      </a>

      {/* Aurora field. Purely atmospheric, so it never intercepts pointers. */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-1/4 -left-1/4 size-[70vmax] rounded-full motion-safe:animate-drift-a"
          style={{
            background:
              "radial-gradient(circle at center, rgba(201,241,88,0.09), transparent 62%)",
          }}
        />
        <div
          className="absolute -right-1/4 -bottom-1/3 size-[80vmax] rounded-full motion-safe:animate-drift-b"
          style={{
            background:
              "radial-gradient(circle at center, rgba(63,213,190,0.07), transparent 62%)",
          }}
        />
        <div
          className="absolute top-1/4 right-1/4 size-[55vmax] rounded-full motion-safe:animate-drift-c"
          style={{
            background:
              "radial-gradient(circle at center, rgba(232,234,238,0.04), transparent 62%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 90% at 50% 38%, transparent 55%, rgba(0,0,0,0.38) 100%)",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-6xl px-6 md:px-10">
        <header className="flex items-center justify-between gap-4 py-8 motion-safe:animate-rise">
          <span className="text-base font-semibold tracking-tight">
            Eitan Rafael
          </span>
          <a
            href="#contact"
            className="font-mono text-xs text-subtle no-underline transition-colors hover:text-brand"
          >
            Get in touch ↓
          </a>
        </header>

        <main id="main">
          <section
            id="hero"
            className="relative pt-14 pb-16 md:pt-20 md:pb-24"
            aria-labelledby="hero-h"
            data-face="1"
          >
            <div className="relative grid items-center gap-14 md:grid-cols-[1fr_auto]">
              <div>
                <h1 id="hero-h" className="leading-[0.95]">
                  <span
                    className="block text-6xl font-extrabold tracking-[0.02em] text-transparent uppercase motion-safe:animate-rise md:text-8xl"
                    style={{ WebkitTextStroke: "1.5px #E8EAEE" }}
                  >
                    Eitan
                  </span>
                  <span className="mt-1 block text-6xl font-extrabold tracking-[0.02em] uppercase motion-safe:animate-rise motion-safe:[animation-delay:100ms] md:text-8xl">
                    Rafael
                  </span>
                </h1>
                <p className="mt-6 font-mono text-sm tracking-[0.35em] text-subtle motion-safe:animate-rise motion-safe:[animation-delay:180ms]">
                  ( ETHED )
                </p>
                <ul className="mt-10 grid gap-3 text-lg text-subtle motion-safe:animate-rise motion-safe:[animation-delay:260ms]">
                  {DISCIPLINES.map((label) => (
                    <li key={label} className="flex items-baseline gap-4">
                      <span aria-hidden className="font-mono text-sm text-brand">
                        ✦
                      </span>
                      {label}
                    </li>
                  ))}
                </ul>
                <div className="mt-10 flex flex-wrap items-center gap-4 motion-safe:animate-rise motion-safe:[animation-delay:340ms]">
                  <a
                    href="#work"
                    className="rounded-full bg-brand px-6 py-3 font-mono text-sm font-medium text-ink-950 transition-colors hover:bg-fg"
                  >
                    See the systems
                  </a>
                  <a
                    href="#contact"
                    className="rounded-full border border-ink-700 px-6 py-3 font-mono text-sm text-subtle transition-colors hover:border-ink-600 hover:text-fg"
                  >
                    Get in touch
                  </a>
                </div>
              </div>
              <HeroPortrait />
            </div>
          </section>

          <section
            className="pb-20 md:pb-24"
            aria-label="Introduction"
            data-face="6"
          >
            <p
              id="intro-line"
              data-reveal
              className={`max-w-3xl text-2xl leading-snug font-semibold tracking-[-0.02em] text-balance md:text-4xl ${REVEAL}`}
            >
              I build production systems where CRMs, messaging APIs and AI
              agents meet.
            </p>
            <p
              data-reveal
              className={`mt-6 max-w-2xl text-lg leading-relaxed text-subtle ${REVEAL}`}
            >
              I run <span className="text-fg">Ethed</span>, an independent
              practice serving 25+ businesses in Israel and the US. My largest
              engagement is an exclusive contract with Richer LTD, where I own
              roughly 340 production automations.
            </p>
          </section>

          {/* The pipeline every one of these systems sits inside. */}
          <section
            className="border-t border-ink-800 py-12 md:py-16"
            aria-hidden
            data-face="3"
          >
            <div
              data-reveal
              className="transition-opacity duration-1000 ease-out data-hidden:opacity-0 motion-reduce:transition-none"
            >
              <svg
                viewBox="0 0 1200 88"
                className="w-full"
                fill="none"
                role="presentation"
                focusable="false"
              >
                <defs>
                  <linearGradient id="edge-l" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#090C10" />
                    <stop offset="1" stopColor="#090C10" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="edge-r" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#090C10" stopOpacity="0" />
                    <stop offset="1" stopColor="#090C10" />
                  </linearGradient>
                </defs>
                <line
                  x1="0"
                  y1="40"
                  x2="1200"
                  y2="40"
                  stroke="#232A34"
                  strokeWidth="1.5"
                />
                <line
                  x1="0"
                  y1="40"
                  x2="1200"
                  y2="40"
                  stroke="#C9F158"
                  strokeWidth="1.5"
                  strokeDasharray="2 12"
                  opacity="0.3"
                  className="motion-reduce:hidden"
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    from="0"
                    to="-112"
                    dur="7s"
                    repeatCount="indefinite"
                  />
                </line>
                <g className="motion-reduce:hidden">
                  {["0s", "3s", "6s"].map((begin) => (
                    <g key={begin}>
                      <circle r="9" fill="#C9F158" opacity="0.15" />
                      <circle r="3.5" fill="#C9F158" />
                      <animateMotion
                        path="M0,40 L1200,40"
                        dur="9s"
                        begin={begin}
                        repeatCount="indefinite"
                      />
                    </g>
                  ))}
                </g>
                <g>
                  {[120, 360, 600, 840, 1080].map((cx) => {
                    const lit = cx === 600;
                    return (
                      <g key={cx}>
                        <circle
                          cx={cx}
                          cy="40"
                          r="8"
                          fill="#090C10"
                          stroke={lit ? "#C9F158" : "#364050"}
                          strokeWidth="1.5"
                        />
                        <circle
                          cx={cx}
                          cy="40"
                          r="3"
                          fill={lit ? "#C9F158" : "#737A86"}
                        />
                      </g>
                    );
                  })}
                </g>
                <rect x="0" y="20" width="70" height="40" fill="url(#edge-l)" />
                <rect
                  x="1130"
                  y="20"
                  width="70"
                  height="40"
                  fill="url(#edge-r)"
                />
              </svg>
              <div className="mt-3 grid grid-cols-5 text-center font-mono text-[10px] tracking-[0.15em] text-faint uppercase md:text-xs">
                {PIPELINE.map((stage) => (
                  <span key={stage}>{stage}</span>
                ))}
              </div>
            </div>
          </section>

          <section
            id="work"
            className="border-t border-ink-800 py-20 md:py-28"
            aria-labelledby="work-h"
            data-face="3"
          >
            <div
              data-reveal
              className={`mb-12 flex items-baseline justify-between ${REVEAL}`}
            >
              <h2
                id="work-h"
                className="text-2xl font-semibold tracking-tight md:text-3xl"
              >
                Systems I built and run
              </h2>
              <span aria-hidden className="font-mono text-xs text-faint">
                01
              </span>
            </div>
            <div className="grid gap-4">
              {projects.map((project, i) => (
                <Link
                  key={project.slug}
                  href={`/work/${project.slug}`}
                  data-reveal
                  className={`group grid gap-6 rounded-xl border border-ink-800 bg-ink-900 p-7 no-underline transition-all duration-300 hover:border-ink-600 hover:bg-ink-800 md:grid-cols-[1fr_auto] md:items-center md:p-9 ${REVEAL}`}
                >
                  <div>
                    <p className="font-mono text-xs text-faint">
                      {String(i + 1).padStart(2, "0")} / {project.handle}
                    </p>
                    <h3 className="mt-3 text-xl font-semibold tracking-tight transition-colors group-hover:text-brand md:text-2xl">
                      {project.name}
                    </h3>
                    <p className="mt-3 max-w-xl leading-relaxed text-subtle">
                      {project.summary}
                    </p>
                    <p className="mt-5 font-mono text-xs text-faint">
                      {project.stack.slice(0, 4).join(" · ")}
                    </p>
                    {/* Affordance only — a real <button> here would nest an
                        interactive element inside the card's link. The whole
                        card is the control; this makes that visible.

                        Filled rather than outlined on purpose: an outlined pill
                        on ink-700 is this site's *badge* treatment (the
                        synthetic-data labels use it), so it read as a label.
                        Filled brand is used nowhere except real actions.

                        group-active, not active: the pressed state has to fire
                        when the card — the actual link — is pressed, not only
                        when the pointer is over this span. */}
                    <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 font-mono text-xs font-medium text-ink-950 transition-all duration-150 group-hover:bg-fg group-active:scale-[0.98] motion-reduce:transition-none">
                      Open case study
                      <ArrowRight
                        aria-hidden
                        className="size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                      />
                    </span>
                  </div>
                  <dl className="flex gap-10 md:flex-col md:gap-5 md:border-l md:border-ink-700 md:pl-8">
                    {project.scale.slice(0, 2).map((stat) => (
                      <div key={stat.label}>
                        <dt className="order-2 font-mono text-xs text-faint">
                          {stat.label}
                        </dt>
                        <dd className="font-mono text-2xl text-fg">
                          {stat.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </Link>
              ))}
            </div>
          </section>

          <section
            className="border-t border-ink-800 py-20 md:py-28"
            aria-labelledby="now-h"
            data-face="0"
          >
            <div
              data-reveal
              className={`grid gap-10 md:grid-cols-[220px_1fr] ${REVEAL}`}
            >
              <div className="flex items-baseline justify-between md:block">
                <h2
                  id="now-h"
                  className="text-2xl font-semibold tracking-tight md:text-3xl"
                >
                  Currently
                </h2>
                <span aria-hidden className="font-mono text-xs text-faint">
                  02
                </span>
              </div>
              <div className="max-w-2xl space-y-6 text-lg leading-relaxed text-subtle">
                <p>
                  Exclusive engineering contract with{" "}
                  <span className="text-fg">Richer LTD</span>, owning their
                  automation and integration infrastructure end to end —
                  architecture, monitoring and incident response. Graduate of
                  HackerU&apos;s AI Solutions Architect programme.
                </p>
                <p>
                  Before engineering I worked in operations and sales, which is
                  why I start every build by watching how people actually work
                  rather than by reading a requirements document.
                </p>
              </div>
            </div>
          </section>

          <section
            className="border-t border-ink-800 py-20 md:py-28"
            aria-labelledby="stack-h"
            data-face="2"
          >
            <div
              data-reveal
              className={`mb-12 flex items-baseline justify-between ${REVEAL}`}
            >
              <h2
                id="stack-h"
                className="text-2xl font-semibold tracking-tight md:text-3xl"
              >
                What I work with
              </h2>
              <span aria-hidden className="font-mono text-xs text-faint">
                03
              </span>
            </div>
            <div
              data-reveal
              className={`grid gap-4 md:grid-cols-3 ${REVEAL}`}
            >
              {CAPABILITIES.map((group) => (
                <div
                  key={group.label}
                  className="rounded-xl border border-ink-800 p-7"
                >
                  <h3 className="font-mono text-xs tracking-[0.15em] text-brand uppercase">
                    {group.label}
                  </h3>
                  <p className="mt-4 leading-relaxed text-subtle">
                    {group.body}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section
            id="contact"
            className="border-t border-ink-800 py-20 md:py-28"
            aria-labelledby="contact-h"
            data-face="4"
          >
            <div data-reveal className={REVEAL}>
              <h2
                id="contact-h"
                className="text-2xl font-semibold tracking-tight md:text-3xl"
              >
                Get in touch
              </h2>
              <TrackedLink
                href={`mailto:${EMAIL}`}
                event="Contact Click"
                data={{ channel: "email" }}
                className="mt-8 inline-block font-mono text-xl break-all text-fg underline decoration-ink-600 underline-offset-8 transition-colors hover:text-brand hover:decoration-brand md:text-3xl"
              >
                {EMAIL}
              </TrackedLink>
              <div className="mt-8">
                {/* The conversion action leads the row — a convinced reader's
                    next step is the CV, not another profile. Filled pill =
                    this site's primary-action treatment. */}
                <TrackedLink
                  href={RESUME}
                  event="Resume Download"
                  download
                  className="mr-6 inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 font-mono text-xs font-medium text-ink-950 transition-colors hover:bg-fg"
                >
                  Résumé
                  <span aria-hidden>↓</span>
                </TrackedLink>
                <TrackedLink
                  href={LINKEDIN}
                  event="Contact Click"
                  data={{ channel: "linkedin" }}
                  external
                  className="font-mono text-sm text-subtle underline decoration-ink-600 underline-offset-4 transition-colors hover:text-brand hover:decoration-brand"
                >
                  LinkedIn ↗
                </TrackedLink>
                <TrackedLink
                  href={GITHUB}
                  event="Contact Click"
                  data={{ channel: "github" }}
                  external
                  className="ml-6 font-mono text-sm text-subtle underline decoration-ink-600 underline-offset-4 transition-colors hover:text-brand hover:decoration-brand"
                >
                  GitHub ↗
                </TrackedLink>
              </div>
            </div>
          </section>
        </main>

        <footer className="border-t border-ink-800 py-10">
          <p className="font-mono text-xs leading-relaxed text-faint">
            The three demos on this site run on synthetic data. No client data
            appears anywhere in them.
          </p>
        </footer>
      </div>
    </div>
  );
}
