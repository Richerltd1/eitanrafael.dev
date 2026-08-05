import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { projects } from "@/lib/projects";

// TODO Eitan: add your email here and it will appear in the contact section.
const EMAIL: string | null = null;
const LINKEDIN = "https://linkedin.com/in/eitan-rafael-86010738a";

const CAPABILITIES = [
  {
    label: "Integrations & automation",
    items: [
      "REST APIs",
      "webhooks",
      "event-driven flows",
      "Make.com",
      "n8n (self-hosted)",
      "WhatsApp Business API",
      "Fireberry CRM",
    ],
  },
  {
    label: "AI",
    items: [
      "agent development",
      "LangChain",
      "prompt engineering",
      "RAG",
      "Langfuse",
      "AI security / Zero Trust",
    ],
  },
  {
    label: "Engineering",
    items: [
      "TypeScript",
      "Next.js",
      "React",
      "Node.js",
      "Supabase",
      "PostgreSQL",
      "Vercel",
    ],
  },
];

/** Section marker. Mono, because everything factual on this site is mono. */
function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">
      {children}
    </p>
  );
}

export default function Home() {
  return (
    <>
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-6 py-5">
          <span className="font-mono text-xs tracking-[0.18em] uppercase">
            Eitan Rafael
          </span>
          <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
            Holon, Israel
          </span>
          <span className="ml-auto flex items-center gap-2 font-mono text-xs text-muted-foreground">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full rounded-full bg-healthy/70 motion-safe:animate-ping" />
              <span className="relative inline-flex size-2 rounded-full bg-healthy" />
            </span>
            Open to roles
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-6">
        <section className="border-b border-border py-20 md:py-28">
          <h1 className="max-w-3xl text-4xl leading-[1.08] font-medium tracking-[-0.02em] text-balance md:text-6xl">
            I build production systems where CRMs, messaging APIs and AI agents
            meet.
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Automation and integration engineer. I run Ethed, an independent
            practice serving 25+ businesses in Israel and the US. My largest
            engagement is an exclusive contract with Richer LTD, where I own
            roughly 340 production automations.
          </p>
        </section>

        {/* The signature: three systems presented the way he monitors them.
            Each row links to the case study; each demo is a real route here. */}
        <section className="border-b border-border py-16">
          <Eyebrow>Systems I built and run</Eyebrow>
          <ul className="mt-8">
            {projects.map((project, i) => (
              <li key={project.slug}>
                <Link
                  href={`/work/${project.slug}`}
                  className="group -mx-4 flex flex-col gap-5 rounded-lg px-4 py-7 transition-colors hover:bg-card focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-healthy motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 md:flex-row md:items-baseline md:gap-8"
                  style={{ animationDelay: `${i * 90}ms` }}
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <span className="size-2 shrink-0 rounded-full bg-healthy shadow-[0_0_10px] shadow-healthy/50" />
                      <h2 className="text-xl font-medium tracking-[-0.01em] md:text-2xl">
                        {project.name}
                      </h2>
                    </div>
                    <p className="max-w-lg leading-relaxed text-muted-foreground">
                      {project.summary}
                    </p>
                    <p className="font-mono text-xs text-muted-foreground/80">
                      {project.stack.slice(0, 4).join(" · ")}
                    </p>
                  </div>

                  <dl className="flex shrink-0 gap-8 md:flex-col md:gap-2 md:text-right">
                    {project.scale.slice(0, 2).map((s) => (
                      <div key={s.label}>
                        <dd className="font-mono text-lg text-foreground">
                          {s.value}
                        </dd>
                        <dt className="font-mono text-xs text-muted-foreground">
                          {s.label}
                        </dt>
                      </div>
                    ))}
                  </dl>

                  <ArrowRight className="hidden size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-healthy md:block" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="grid gap-12 border-b border-border py-16 md:grid-cols-[1fr_1.2fr]">
          <div>
            <Eyebrow>Currently</Eyebrow>
            <p className="mt-6 leading-relaxed text-muted-foreground">
              Exclusive engineering contract with Richer LTD, owning their
              automation and integration infrastructure end to end — architecture,
              monitoring and incident response. Finishing HackerU&apos;s AI
              Solutions Architect programme in August 2026.
            </p>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Before engineering I worked in operations and sales, which is why I
              start every build by watching how people actually work rather than
              by reading a requirements document.
            </p>
          </div>

          <div>
            <Eyebrow>What I work with</Eyebrow>
            <dl className="mt-6 space-y-5">
              {CAPABILITIES.map((group) => (
                <div
                  key={group.label}
                  className="grid gap-1 border-t border-border pt-4 sm:grid-cols-[10rem_1fr] sm:gap-4"
                >
                  <dt className="font-mono text-xs tracking-wide text-muted-foreground uppercase">
                    {group.label}
                  </dt>
                  <dd className="font-mono text-sm leading-relaxed">
                    {group.items.join(", ")}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="py-16">
          <Eyebrow>Get in touch</Eyebrow>
          <div className="mt-6 flex flex-wrap gap-x-10 gap-y-3 font-mono text-sm">
            {EMAIL && (
              <a
                href={`mailto:${EMAIL}`}
                className="underline-offset-4 transition-colors hover:text-healthy hover:underline"
              >
                {EMAIL}
              </a>
            )}
            <a
              href={LINKEDIN}
              target="_blank"
              rel="noreferrer"
              className="underline-offset-4 transition-colors hover:text-healthy hover:underline"
            >
              LinkedIn
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-5xl px-6 py-6 font-mono text-xs text-muted-foreground">
          The three demos on this site run on synthetic data. No client data
          appears anywhere in them.
        </div>
      </footer>
    </>
  );
}
