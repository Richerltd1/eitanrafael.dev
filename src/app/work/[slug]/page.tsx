import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { DemoFrame } from "@/components/demo-frame";
import { getProject, projects } from "@/lib/projects";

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

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">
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

  return (
    <>
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-3xl items-center gap-4 px-6 py-5">
          <Link
            href="/"
            className="group flex items-center gap-2 font-mono text-xs tracking-[0.18em] uppercase underline-offset-4 transition-colors hover:text-healthy"
          >
            <ArrowLeft className="size-3 transition-transform group-hover:-translate-x-0.5" />
            Eitan Rafael
          </Link>
          <code className="ml-auto font-mono text-xs text-muted-foreground">
            {project.handle}
          </code>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-6">
        <section className="py-16 md:py-20">
          <h1 className="text-3xl leading-[1.1] font-medium tracking-[-0.02em] text-balance md:text-5xl">
            {project.name}
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
            {project.summary}
          </p>

          {/* Spec table. Dense and factual, in the register of the systems
              themselves rather than of a portfolio. */}
          <dl className="mt-10 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
            {[
              { k: "Client", v: project.client },
              { k: "Role", v: project.role },
              { k: "Period", v: project.period },
              { k: "Stack", v: project.stack.join(", ") },
            ].map((row) => (
              <div key={row.k} className="bg-card px-4 py-3">
                <dt className="font-mono text-xs tracking-wide text-muted-foreground uppercase">
                  {row.k}
                </dt>
                <dd className="mt-1 font-mono text-sm leading-relaxed">
                  {row.v}
                </dd>
              </div>
            ))}
          </dl>

          <dl className="mt-6 flex flex-wrap gap-x-12 gap-y-4">
            {project.scale.map((s) => (
              <div key={s.label}>
                <dd className="font-mono text-2xl">{s.value}</dd>
                <dt className="font-mono text-xs text-muted-foreground">
                  {s.label}
                </dt>
              </div>
            ))}
          </dl>
        </section>

        <section className="border-t border-border py-12">
          <Eyebrow>The problem</Eyebrow>
          <p className="mt-6 leading-relaxed text-muted-foreground">
            {project.problem}
          </p>
        </section>

        <DemoFrame
          src={`/demo/${project.handle}`}
          handle={project.handle}
          note={project.demoNote}
        />

        <section className="border-t border-border py-12">
          <Eyebrow>What I built</Eyebrow>
          <ul className="mt-6 space-y-4">
            {project.build.map((item) => (
              <li
                key={item}
                className="flex gap-4 leading-relaxed text-muted-foreground"
              >
                <span
                  aria-hidden
                  className="mt-2.5 size-1.5 shrink-0 rounded-full bg-healthy/70"
                />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="border-t border-border py-12">
          <Eyebrow>The hard part</Eyebrow>
          <h2 className="mt-6 text-xl font-medium tracking-[-0.01em]">
            {project.hardPart.title}
          </h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            {project.hardPart.body}
          </p>
        </section>

        <section className="border-t border-border py-12">
          <Eyebrow>Outcome</Eyebrow>
          <p className="mt-6 leading-relaxed text-muted-foreground">
            {project.outcome}
          </p>
        </section>

        <nav className="flex flex-wrap gap-x-8 gap-y-3 border-t border-border py-12 font-mono text-sm">
          {projects
            .filter((p) => p.slug !== project.slug)
            .map((p) => (
              <Link
                key={p.slug}
                href={`/work/${p.slug}`}
                className="group flex items-center gap-2 underline-offset-4 transition-colors hover:text-healthy hover:underline"
              >
                <span className="size-1.5 rounded-full bg-healthy/70" />
                {p.name}
              </Link>
            ))}
        </nav>
      </main>
    </>
  );
}
