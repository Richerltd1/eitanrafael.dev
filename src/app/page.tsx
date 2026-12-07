import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Play } from "lucide-react";
import { HeroPortrait } from "@/components/hero-portrait";
import { Reveal } from "@/components/reveal";
import { TrackedLink } from "@/components/tracked-link";
import { projects } from "@/lib/projects";
import { shipped } from "@/lib/shipped";

const EMAIL = "ethedoss@gmail.com";
const LINKEDIN = "https://linkedin.com/in/eitanrafaelo";
/** Served from /public; build_resume_pdf.py re-syncs it on every rebuild. */
const RESUME = "/Eitan-Rafael-Resume.pdf";

/** Scroll-reveal classes. Inverted from the handoff on purpose: the hidden
 *  state only exists while JS stamps `data-hidden`, so content shipped by the
 *  server is always visible — no JS, no observer, no problem (ADR 0003). */
const REVEAL =
  "transition-all duration-700 ease-out data-hidden:opacity-0 data-hidden:translate-y-4 motion-reduce:transition-none";

/** Grouped as on the résumé, so the two never disagree. */
const CAPABILITIES = [
  {
    label: "Automation",
    body: "Make.com, n8n with JavaScript Code nodes, REST APIs, webhooks, event-driven flows, CRM sync, lead routing and qualification, error alerting, scheduled jobs",
  },
  {
    label: "AI",
    body: "Agent development, multi-agent systems, voice agents, MCP servers, RAG, LLM observability with Langfuse, OpenAI, Claude, Claude Code, Gemini, ElevenLabs",
  },
  {
    label: "Engineering",
    body: "JavaScript, TypeScript, SQL, Node.js, Next.js, React, Supabase and PostgreSQL, Vercel, Playwright, Capacitor",
  },
  {
    label: "Platforms",
    body: "Fireberry CRM, WhatsApp Business API (GreenAPI, HookMyApp, Periskope), Telegram, Google Workspace, Airtable, Monday",
  },
  {
    label: "With clients",
    body: "Discovery, stakeholder management, technical training, consultative sales. Hebrew native, English fluent",
  },
];

/** A number inside prose, set in mono — data reads as data. */
function Fig({ children }: { children: React.ReactNode }) {
  return <span className="font-mono text-[0.94em] text-fg">{children}</span>;
}

/** Renders `figures` inside `text` in mono. */
function WithFigures({ text, figures }: { text: string; figures: string[] }) {
  if (figures.length === 0) return <>{text}</>;
  const escaped = figures.map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts = text.split(new RegExp(`(${escaped.join("|")})`));
  return (
    <>
      {parts.map((part, i) =>
        figures.includes(part) ? <Fig key={i}>{part}</Fig> : part,
      )}
    </>
  );
}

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
              "radial-gradient(circle at center, rgba(201,241,88,0.08), transparent 62%)",
          }}
        />
        <div
          className="absolute -right-1/4 -bottom-1/3 size-[80vmax] rounded-full motion-safe:animate-drift-b"
          style={{
            background:
              "radial-gradient(circle at center, rgba(63,213,190,0.06), transparent 62%)",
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
        <header className="flex items-center justify-between gap-4 py-6 motion-safe:animate-rise">
          <span className="text-base font-semibold tracking-tight">
            Eitan Rafael
          </span>
          <nav aria-label="Page" className="flex items-center gap-6">
            <a
              href="#work"
              className="hidden font-mono text-xs text-subtle no-underline transition-colors hover:text-brand sm:inline"
            >
              Systems
            </a>
            <a
              href="#shipped"
              className="hidden font-mono text-xs text-subtle no-underline transition-colors hover:text-brand sm:inline"
            >
              More work
            </a>
            <a
              href="#contact"
              className="font-mono text-xs text-subtle no-underline transition-colors hover:text-brand"
            >
              Get in touch
            </a>
          </nav>
        </header>

        <main id="main">
          {/* The first screen has one job: say who this is and put the first
              System in view. It used to spend the whole laptop viewport on a
              name, and the thesis of the site sat below the fold. */}
          <section
            id="hero"
            className="relative pt-6 pb-12 md:pt-10 md:pb-14"
            aria-labelledby="hero-h"
            data-face="1"
          >
            <div className="relative grid items-center gap-12 md:grid-cols-[1fr_auto] md:gap-16">
              <div>
                <h1
                  id="hero-h"
                  className="text-5xl leading-[0.95] font-extrabold tracking-[0.01em] uppercase md:text-7xl"
                >
                  <span
                    className="block text-transparent motion-safe:animate-rise"
                    style={{ WebkitTextStroke: "1.5px #E8EAEE" }}
                  >
                    Eitan
                  </span>
                  <span className="block motion-safe:animate-rise motion-safe:[animation-delay:80ms]">
                    Rafael
                  </span>
                </h1>
                <p
                  id="intro-line"
                  className="mt-8 max-w-xl text-xl leading-snug font-semibold tracking-[-0.015em] text-balance motion-safe:animate-rise motion-safe:[animation-delay:160ms] md:text-2xl"
                >
                  I build production systems where CRMs, messaging APIs and AI
                  agents meet.
                </p>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-subtle motion-safe:animate-rise motion-safe:[animation-delay:220ms] md:text-lg">
                  At Richer LTD I run <Fig>~340</Fig> production automations
                  and a learning platform with <Fig>4,000+</Fig> users. Through
                  my own practice, Ethed, I have delivered <Fig>40+</Fig>{" "}
                  projects for <Fig>25+</Fig> businesses in Israel and the US.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3 motion-safe:animate-rise motion-safe:[animation-delay:280ms]">
                  <a
                    href="#work"
                    className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 font-mono text-sm font-medium text-ink-950 transition-colors hover:bg-fg"
                  >
                    See the systems
                    <ArrowDown aria-hidden className="size-3.5" />
                  </a>
                  <TrackedLink
                    href={RESUME}
                    event="Resume Download"
                    data={{ from: "hero" }}
                    download
                    className="inline-flex items-center gap-2 rounded-full border border-ink-700 px-5 py-2.5 font-mono text-sm text-subtle transition-colors hover:border-ink-600 hover:text-fg"
                  >
                    Download résumé
                  </TrackedLink>
                </div>
              </div>
              <HeroPortrait />
            </div>
          </section>

          <section
            id="work"
            className="border-t border-ink-800 pt-10 pb-16 md:pb-20"
            aria-labelledby="work-h"
            data-face="3"
          >
            <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
              <h2
                id="work-h"
                className="text-2xl font-semibold tracking-tight md:text-3xl"
              >
                Systems I built and run
              </h2>
              <p className="text-sm text-faint">
                Each one runs in your browser, on synthetic data.
              </p>
            </div>
            <div className="grid gap-4">
              {projects.map((project) => (
                <Link
                  key={project.slug}
                  href={`/work/${project.slug}`}
                  data-reveal
                  className={`group grid gap-6 rounded-xl border border-ink-800 bg-ink-900/80 p-7 no-underline transition-[border-color,background-color,opacity,translate] duration-300 hover:border-ink-600 hover:bg-ink-800/80 md:grid-cols-[1fr_auto] md:items-center md:p-9 ${REVEAL}`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <code className="font-mono text-xs text-faint">
                        /demo/{project.handle}
                      </code>
                      {/* Outlined chip = this site's badge treatment. */}
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-ink-700 px-2.5 py-0.5 font-mono text-[11px] text-subtle">
                        <Play
                          aria-hidden
                          className="size-2.5 fill-brand text-brand"
                        />
                        Runnable demo
                      </span>
                    </div>
                    <h3 className="mt-4 text-xl font-semibold tracking-tight transition-colors group-hover:text-brand md:text-2xl">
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
                        is this site's *badge* treatment (the "Runnable demo"
                        chip above uses it), so it read as a label. Filled brand
                        is used nowhere except real actions.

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
                  <dl className="flex gap-10 md:min-w-44 md:flex-col md:gap-5 md:border-l md:border-ink-700 md:pl-8">
                    {project.scale.slice(0, 2).map((stat) => (
                      <div key={stat.label} className="flex flex-col-reverse">
                        <dt className="mt-1 font-mono text-xs text-faint">
                          {stat.label}
                        </dt>
                        <dd className="font-mono text-2xl text-fg tabular-nums">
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
            id="shipped"
            className="border-t border-ink-800 py-16 md:py-20"
            aria-labelledby="shipped-h"
            data-face="6"
          >
            <div
              data-reveal
              className={`grid gap-10 md:grid-cols-[220px_1fr] ${REVEAL}`}
            >
              <div>
                <h2
                  id="shipped-h"
                  className="text-2xl font-semibold tracking-tight md:text-3xl"
                >
                  Also in production
                </h2>
                <p className="mt-3 max-w-56 text-sm leading-relaxed text-faint">
                  Work with no demo on this site, at Richer and for clients.
                </p>
              </div>
              <ul className="divide-y divide-ink-800 border-y border-ink-800">
                {shipped.map((item) => (
                  <li
                    key={item.name}
                    className="grid gap-2 py-6 md:grid-cols-[13rem_1fr] md:gap-8"
                  >
                    <div>
                      <h3 className="font-semibold tracking-tight text-fg">
                        {item.name}
                      </h3>
                      <p className="mt-1 font-mono text-xs text-faint">
                        {item.where}
                      </p>
                    </div>
                    <p className="max-w-[62ch] leading-relaxed text-subtle">
                      <WithFigures text={item.body} figures={item.figures} />
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section
            className="border-t border-ink-800 py-16 md:py-20"
            aria-labelledby="now-h"
            data-face="0"
          >
            <div
              data-reveal
              className={`grid gap-10 md:grid-cols-[220px_1fr] ${REVEAL}`}
            >
              <h2
                id="now-h"
                className="text-2xl font-semibold tracking-tight md:text-3xl"
              >
                Currently
              </h2>
              <div className="max-w-2xl space-y-6 text-lg leading-relaxed text-subtle">
                <p>
                  Automation and integration engineer on contract at{" "}
                  <span className="text-fg">Richer LTD</span> since March 2026,
                  owning their automation and integration infrastructure end to
                  end: architecture, monitoring and incident response. Graduate
                  of HackerU&apos;s AI Solutions Architect programme.
                </p>
                <p>
                  Before engineering I sold programmes in admissions at Richer
                  College, ran a logistics operation, and co-founded a real
                  estate business in Pittsburgh. The lead-management problems I
                  hit in sales are the ones I now automate, which is why I start
                  every build by watching how people actually work.
                </p>
              </div>
            </div>
          </section>

          <section
            className="border-t border-ink-800 py-16 md:py-20"
            aria-labelledby="stack-h"
            data-face="2"
          >
            <div
              data-reveal
              className={`grid gap-10 md:grid-cols-[220px_1fr] ${REVEAL}`}
            >
              <h2
                id="stack-h"
                className="text-2xl font-semibold tracking-tight md:text-3xl"
              >
                What I work with
              </h2>
              <dl className="divide-y divide-ink-800 border-y border-ink-800">
                {CAPABILITIES.map((group) => (
                  <div
                    key={group.label}
                    className="grid gap-2 py-5 md:grid-cols-[13rem_1fr] md:gap-8"
                  >
                    <dt className="font-mono text-xs leading-7 tracking-[0.12em] text-brand uppercase">
                      {group.label}
                    </dt>
                    <dd className="max-w-[62ch] leading-relaxed text-subtle">
                      {group.body}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section
            id="contact"
            className="border-t border-ink-800 py-16 md:py-20"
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
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-subtle">
                I&apos;m looking at forward deployed, solutions and automation
                engineering roles. Email is the fastest way to reach me.
              </p>
              <TrackedLink
                href={`mailto:${EMAIL}`}
                event="Contact Click"
                data={{ channel: "email" }}
                className="mt-8 inline-block font-mono text-xl break-all text-fg underline decoration-ink-600 underline-offset-8 transition-colors hover:text-brand hover:decoration-brand md:text-3xl"
              >
                {EMAIL}
              </TrackedLink>
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
                {/* The conversion action leads the row — a convinced reader's
                    next step is the CV, not another profile. Filled pill =
                    this site's primary-action treatment. */}
                <TrackedLink
                  href={RESUME}
                  event="Resume Download"
                  data={{ from: "contact" }}
                  download
                  className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 font-mono text-sm font-medium text-ink-950 transition-colors hover:bg-fg"
                >
                  Résumé
                  <ArrowDown aria-hidden className="size-3.5" />
                </TrackedLink>
                <TrackedLink
                  href={LINKEDIN}
                  event="Contact Click"
                  data={{ channel: "linkedin" }}
                  external
                  className="inline-flex items-center gap-1.5 font-mono text-sm text-subtle underline decoration-ink-600 underline-offset-4 transition-colors hover:text-brand hover:decoration-brand"
                >
                  LinkedIn
                  <ArrowUpRight aria-hidden className="size-3.5" />
                </TrackedLink>
              </div>
            </div>
          </section>
        </main>

        <footer className="flex flex-wrap items-baseline justify-between gap-4 border-t border-ink-800 py-10">
          <p className="font-mono text-xs leading-relaxed text-faint">
            The three demos on this site run on synthetic data. No client data
            appears anywhere in them.
          </p>
          <p className="font-mono text-xs text-faint">© 2026 Eitan Rafael</p>
        </footer>
      </div>
    </div>
  );
}
