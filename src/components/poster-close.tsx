import { ArrowDownToLine, ArrowUpRight } from "lucide-react";
import { TrackedLink } from "@/components/tracked-link";
import { EMAIL, LINKEDIN, RESUME } from "@/lib/contact";

/**
 * The cobalt close every poster page ends on: one action set at the size of
 * a headline, then the facts to act on it. The home page runs it at the size
 * of the name; a case study, a step smaller.
 */
export function ContactClose({ size = "page" }: { size?: "home" | "page" }) {
  const headline =
    size === "home"
      ? "text-[clamp(6rem,24vw,22rem)] leading-[0.8]"
      : "text-[clamp(4.5rem,15vw,13rem)] leading-[0.82]";
  const from = size === "home" ? "home" : "case-study";

  return (
    <section
      id="contact"
      aria-labelledby="contact-h"
      className="on-cobalt overflow-x-clip bg-cobalt px-6 pt-20 text-paper md:px-10 md:pt-28"
    >
      <h2 id="contact-h" className={`font-gothic uppercase ${headline}`}>
        <TrackedLink
          href={`mailto:${EMAIL}`}
          event="Contact Click"
          data={{ channel: "email", from: `${from}-close` }}
          className="k-slide group inline-flex items-start gap-[0.04em] decoration-[0.05em] underline-offset-[0.06em] hover:underline"
        >
          Email me
          <ArrowUpRight
            aria-hidden
            strokeWidth={2.5}
            className="mt-[0.08em] size-[0.42em] shrink-0 transition-transform group-hover:translate-x-[0.04em] group-hover:-translate-y-[0.04em] motion-reduce:transition-none"
          />
        </TrackedLink>
      </h2>

      <div className="mt-10 grid gap-8 border-t-2 border-paper pt-8 md:mt-12 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-12">
        <div>
          <p className="max-w-[46ch] text-xl leading-snug">
            I&apos;m looking at forward deployed, solutions and automation
            engineering roles. Email is the fastest way to reach me.
          </p>
          <TrackedLink
            href={`mailto:${EMAIL}`}
            event="Contact Click"
            data={{ channel: "email", from }}
            className="mt-4 inline-block font-geist-mono text-lg break-all underline decoration-2 underline-offset-[0.3em] hover:text-mist"
          >
            {EMAIL}
          </TrackedLink>
        </div>
        <div className="flex flex-wrap gap-3">
          <TrackedLink
            href={RESUME}
            event="Resume Download"
            data={{ from: size === "home" ? "contact" : "case-study" }}
            download
            className="inline-flex items-center gap-3 bg-paper px-5 py-3 font-semibold text-cobalt transition-colors hover:bg-ink hover:text-paper"
          >
            Download résumé
            <ArrowDownToLine aria-hidden className="size-4.5" />
          </TrackedLink>
          <TrackedLink
            href={LINKEDIN}
            event="Contact Click"
            data={{ channel: "linkedin", from }}
            external
            className="inline-flex items-center gap-3 border-2 border-paper px-5 py-2.5 font-semibold transition-colors hover:bg-paper hover:text-cobalt"
          >
            LinkedIn
            <ArrowUpRight aria-hidden className="size-4.5" />
          </TrackedLink>
        </div>
      </div>
    </section>
  );
}

export function PosterFooter() {
  return (
    <footer className="on-cobalt flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 bg-cobalt px-6 pt-16 pb-8 font-geist-mono text-[12px] leading-relaxed text-mist md:px-10">
      <p>
        The three demos on this site run on synthetic data. No client data
        appears anywhere in them.
      </p>
      <p>© 2026 Eitan Rafael</p>
    </footer>
  );
}
