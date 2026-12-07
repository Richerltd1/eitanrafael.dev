import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Play } from "lucide-react";
import { DemoFrame } from "@/components/demo-frame";
import { ContactClose, PosterFooter } from "@/components/poster-close";
import { Reveal } from "@/components/reveal";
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

const MONO_LABEL =
  "font-geist-mono text-[11px] leading-snug tracking-[0.08em] uppercase";

/** One chapter of the case study: its heading in the left column, the
 *  content beside it. The four headings are the case study's outline, so
 *  they are real headings that screen readers and skimmers navigate by. */
function Chapter({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-6 border-t-2 border-ink px-6 py-14 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:gap-12 md:px-10 md:py-20"
    >
      <h2
        id={id}
        data-reveal
        className="font-gothic text-[clamp(2.5rem,4.5vw,4rem)] leading-[0.88] uppercase"
      >
        <span className="k-line">
          <span>{title}</span>
        </span>
      </h2>
      <div data-reveal className="k-block max-w-[68ch] [--d:100ms]">
        {children}
      </div>
    </section>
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
  const facts = [
    { k: "Client", v: project.client },
    { k: "Role", v: project.role },
    { k: "Period", v: project.period },
    { k: "Stack", v: project.stack.join(", "), mono: true },
  ];

  return (
    <>
      <Reveal />

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:bg-paper focus:px-4 focus:py-2 focus:font-geist-mono focus:text-sm focus:text-ink"
      >
        Skip to content
      </a>

      <header className="on-cobalt bg-cobalt text-paper">
        <div className="flex items-center gap-4 px-6 py-4 md:px-10">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 font-geist-mono text-[12px] tracking-[0.08em] uppercase hover:underline"
          >
            <ArrowLeft
              aria-hidden
              className="size-3.5 transition-transform group-hover:-translate-x-0.5 motion-reduce:transition-none"
            />
            Eitan Rafael
          </Link>
          <code className="ml-auto font-geist-mono text-[12px] text-mist">
            /demo/{project.handle}
          </code>
        </div>
      </header>

      <main id="main" className="flex-1">
        <section
          aria-labelledby="case-h"
          className="on-cobalt bg-cobalt px-6 pt-8 pb-12 text-paper md:px-10 md:pt-14 md:pb-16"
        >
          <h1
            id="case-h"
            className="font-gothic text-[clamp(4rem,11vw,10.5rem)] leading-[0.86] text-balance uppercase"
          >
            <span className="k-line k-rise">
              <span>{project.name}</span>
            </span>
          </h1>
          <p className="k-fade mt-8 max-w-[52ch] text-xl leading-snug [--d:200ms] md:text-2xl">
            {project.summary}
          </p>
        </section>

        {/* Facts, dense and plain: the register of the systems themselves
            rather than of a portfolio. */}
        <section aria-label="Facts" className="px-6 py-10 md:px-10 md:py-12">
          <dl className="grid gap-[2px] border-y-2 border-ink bg-ink sm:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_0.6fr_2fr]">
            {facts.map((row) => (
              <div key={row.k} className="bg-paper py-4 sm:px-5">
                <dt className={`${MONO_LABEL} text-ink-soft`}>{row.k}</dt>
                <dd
                  className={`mt-1.5 leading-snug ${row.mono ? "font-geist-mono text-[13px]" : "text-[16px] font-semibold"}`}
                >
                  {row.v}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
            <dl className="flex flex-wrap gap-x-12 gap-y-6">
              {project.scale.map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse">
                  <dt className={`${MONO_LABEL} mt-1.5 text-ink-soft`}>
                    {stat.label}
                  </dt>
                  <dd className="font-geist-mono text-[clamp(1.75rem,3vw,2.5rem)] leading-none">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
            <a
              href="#demo"
              className="inline-flex items-center gap-3 bg-cobalt px-5 py-3 font-semibold text-paper transition-colors hover:bg-ink"
            >
              <Play aria-hidden className="size-4 fill-paper" />
              Run the demo
            </a>
          </div>
        </section>

        <Chapter id="problem-h" title="The problem">
          <p className="text-xl leading-relaxed">{project.problem}</p>
        </Chapter>

        <div className="px-6 pb-14 md:px-10 md:pb-20">
          <DemoFrame
            src={`/demo/${project.handle}`}
            handle={project.handle}
            note={project.demoNote}
            guide={project.demoGuide}
          />
        </div>

        <Chapter id="built-h" title="What I built">
          <ul className="border-t-2 border-ink">
            {project.build.map((item) => (
              <li
                key={item}
                className="border-b border-ink/30 py-4 text-[17px] leading-relaxed"
              >
                {item}
              </li>
            ))}
          </ul>
        </Chapter>

        {/* The section that demonstrates engineering judgement, so it gets
            the page's heaviest treatment: a full cobalt sheet. */}
        <section
          aria-labelledby="hard-h"
          className="on-cobalt grid gap-6 bg-cobalt px-6 py-16 text-paper md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:gap-12 md:px-10 md:py-24"
        >
          <h2
            id="hard-h"
            data-reveal
            className="font-gothic text-[clamp(2.5rem,4.5vw,4rem)] leading-[0.88] uppercase"
          >
            <span className="k-line">
              <span>The hard part</span>
            </span>
          </h2>
          <figure data-reveal className="k-block [--d:100ms]">
            <p className="font-gothic text-[clamp(3rem,6.5vw,6rem)] leading-[0.9] text-balance uppercase">
              {project.hardPart.title}
            </p>
            <p className="mt-8 max-w-[62ch] text-xl leading-relaxed">
              {project.hardPart.body}
            </p>
          </figure>
        </section>

        <Chapter id="outcome-h" title="Outcome">
          <p className="text-2xl leading-snug font-semibold tracking-[-0.01em] text-balance">
            {project.outcome}
          </p>
        </Chapter>

        <nav aria-labelledby="others-h" className="border-t-2 border-ink">
          <h2
            id="others-h"
            className="px-6 pt-14 pb-6 font-gothic text-[clamp(2.5rem,4.5vw,4rem)] leading-[0.88] uppercase md:px-10 md:pt-20"
          >
            Other systems
          </h2>
          <ul>
            {others.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/work/${p.slug}`}
                  className="group grid items-end gap-x-10 gap-y-2 border-t-2 border-ink px-6 py-6 transition-colors duration-200 hover:bg-cobalt hover:text-paper md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:px-10"
                >
                  <span className="font-gothic text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[0.9] uppercase">
                    {p.name}
                  </span>
                  <span className="text-[17px] leading-snug text-ink-soft transition-colors group-hover:text-mist">
                    {p.tagline}
                  </span>
                  <ArrowRight
                    aria-hidden
                    className="hidden size-6 transition-transform group-hover:translate-x-1 motion-reduce:transition-none md:block"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <ContactClose />
      </main>

      <PosterFooter />
    </>
  );
}
