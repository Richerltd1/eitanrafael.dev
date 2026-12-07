import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Play } from "lucide-react";
import { DemoFrame } from "@/components/demo-frame";
import { Reveal } from "@/components/reveal";
import { getProject, projects } from "@/lib/projects";

/** Scroll-reveal, hidden-state-by-JS-only — see ADR 0003. */
const REVEAL =
  "transition-all duration-700 ease-out data-hidden:opacity-0 data-hidden:translate-y-4 motion-reduce:transition-none";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: `${project.name} — Eitan Rafael`,
    description: project.summary,
  };
}

/** Section heading. A real heading, not a mono kicker: the four sections are
 *  the case study's outline, and screen readers and skimmers both navigate by
 *  them. The brand tick keeps the accent the kickers used to carry. */
function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-3 text-xl font-semibold tracking-tight text-fg md:text-2xl">
      <span aria-hidden className="h-4 w-0.5 rounded-full bg-brand" />
      {children}
    </h2>
  );
}

export default async function WorkPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const others = projects.filter((p) => p.slug !== project.slug);

  return (
    <div className="min-h-screen bg-ink-950 font-display text-fg">
      <Reveal />

      <header className="border-b border-ink-800">
        <div className="mx-auto flex max-w-3xl items-center gap-4 px-6 py-6">
          <Link
            href="/"
            className="group flex items-center gap-2 font-mono text-xs tracking-[0.15em] uppercase transition-colors hover:text-brand"
          >
            <ArrowLeft className="size-3 transition-transform group-hover:-translate-x-0.5" />
            Eitan Rafael
          </Link>
          <code className="ml-auto font-mono text-xs text-faint">
            {project.handle}
          </code>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-6">
        <section className="py-16 md:py-24">
          <h1 className="text-3xl leading-[1.05] font-extrabold tracking-[-0.02em] text-balance md:text-5xl">
            {project.name}
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-subtle">
            {project.summary}
          </p>

          {/* Spec table — dense and factual, the register of the systems
              themselves rather than of a portfolio. */}
          <dl className="mt-10 grid gap-px overflow-hidden rounded-xl border border-ink-800 bg-ink-800 sm:grid-cols-2">
            {[
              { k: "Client", v: project.client },
              { k: "Role", v: project.role },
              { k: "Period", v: project.period },
              { k: "Stack", v: project.stack.join(", ") },
            ].map((row) => (
              <div key={row.k} className="bg-ink-900 px-4 py-3">
                <dt className="font-mono text-xs tracking-wide text-faint uppercase">
                  {row.k}
                </dt>
                <dd className="mt-1 font-mono text-sm leading-relaxed text-fg">
                  {row.v}
                </dd>
              </div>
            ))}
          </dl>

          <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-5">
            {project.scale.map((stat) => (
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

          <a
            href="#demo"
            className="mt-10 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 font-mono text-sm font-medium text-ink-950 transition-colors hover:bg-fg"
          >
            <Play aria-hidden className="size-3.5 fill-ink-950" />
            Run the demo
          </a>
        </section>

        <section
          data-reveal
          className={`border-t border-ink-800 py-14 ${REVEAL}`}
        >
          <SectionHeading>The problem</SectionHeading>
          <p className="mt-6 text-lg leading-relaxed text-subtle">
            {project.problem}
          </p>
        </section>

        <DemoFrame
          src={`/demo/${project.handle}`}
          handle={project.handle}
          note={project.demoNote}
        />

        <section
          data-reveal
          className={`border-t border-ink-800 py-14 ${REVEAL}`}
        >
          <SectionHeading>What I built</SectionHeading>
          <ul className="mt-6 space-y-4">
            {project.build.map((item) => (
              <li
                key={item}
                className="flex gap-4 leading-relaxed text-subtle"
              >
                <span
                  aria-hidden
                  className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand"
                />
                {item}
              </li>
            ))}
          </ul>
        </section>

        {/* The section that actually demonstrates engineering judgement, so it
            carries more visual weight than the prose around it. */}
        <section
          data-reveal
          className={`border-t border-ink-800 py-14 ${REVEAL}`}
        >
          <SectionHeading>The hard part</SectionHeading>
          <figure className="mt-6 rounded-xl border border-ink-700 bg-ink-900 p-7 md:p-9">
            <p className="text-2xl leading-snug font-semibold tracking-[-0.015em] text-balance text-fg md:text-3xl">
              {project.hardPart.title}
            </p>
            <p className="mt-5 text-lg leading-relaxed text-subtle">
              {project.hardPart.body}
            </p>
          </figure>
        </section>

        <section
          data-reveal
          className={`border-t border-ink-800 py-14 ${REVEAL}`}
        >
          <SectionHeading>Outcome</SectionHeading>
          <p className="mt-6 text-lg leading-relaxed text-subtle">
            {project.outcome}
          </p>
        </section>

        <nav
          aria-label="Other systems"
          className="grid gap-3 border-t border-ink-800 py-12 sm:grid-cols-2"
        >
          {others.map((p) => (
            <Link
              key={p.slug}
              href={`/work/${p.slug}`}
              className="group flex flex-col gap-2 rounded-xl border border-ink-800 p-5 no-underline transition-colors hover:border-ink-600 hover:bg-ink-900"
            >
              <span className="font-mono text-xs text-faint">
                /work/{p.slug}
              </span>
              <span className="flex items-center justify-between gap-3 font-semibold tracking-tight text-fg transition-colors group-hover:text-brand">
                {p.name}
                <ArrowRight
                  aria-hidden
                  className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                />
              </span>
            </Link>
          ))}
        </nav>
      </main>
    </div>
  );
}
