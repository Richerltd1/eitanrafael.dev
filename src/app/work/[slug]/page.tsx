import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { DemoFrame } from "@/components/demo-frame";
import { Reveal } from "@/components/reveal";
import { getProject, projects } from "@/lib/projects";

const REVEAL =
  "opacity-0 translate-y-4 transition-all duration-700 ease-out data-inview:opacity-100 data-inview:translate-y-0 motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0";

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

/** Section kicker. Accent + mono, matching the home page's rhythm. */
function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-xs tracking-[0.15em] text-brand uppercase">
      {children}
    </p>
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
              <div key={stat.label}>
                <dd className="font-mono text-2xl text-fg">{stat.value}</dd>
                <dt className="font-mono text-xs text-faint">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </section>

        <section
          data-reveal
          className={`border-t border-ink-800 py-14 ${REVEAL}`}
        >
          <Kicker>The problem</Kicker>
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
          <Kicker>What I built</Kicker>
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
        <section data-reveal className={`py-14 ${REVEAL}`}>
          <div className="rounded-xl border border-ink-700 bg-ink-900 p-7 md:p-9">
            <Kicker>The hard part</Kicker>
            <h2 className="mt-5 text-xl font-semibold tracking-tight text-fg md:text-2xl">
              {project.hardPart.title}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-subtle">
              {project.hardPart.body}
            </p>
          </div>
        </section>

        <section
          data-reveal
          className={`border-t border-ink-800 py-14 ${REVEAL}`}
        >
          <Kicker>Outcome</Kicker>
          <p className="mt-6 text-lg leading-relaxed text-subtle">
            {project.outcome}
          </p>
        </section>

        <nav className="flex flex-wrap gap-x-8 gap-y-3 border-t border-ink-800 py-12 font-mono text-sm">
          {others.map((p) => (
            <Link
              key={p.slug}
              href={`/work/${p.slug}`}
              className="group flex items-center gap-2 text-subtle transition-colors hover:text-brand"
            >
              <span aria-hidden className="size-1.5 rounded-full bg-brand" />
              {p.name}
            </Link>
          ))}
        </nav>
      </main>
    </div>
  );
}
