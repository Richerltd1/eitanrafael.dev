import type { Metadata } from "next";
import Link from "next/link";
import { Martian_Mono, Mona_Sans } from "next/font/google";
import { ArrowDownToLine, ArrowRight, ArrowUpRight } from "lucide-react";
import { Character } from "../_shared/character";
import {
  EMAIL,
  LEAD,
  PROOF,
  RESUME,
  ROLE,
  SYSTEMS,
  SYSTEMS_NOTE,
} from "../_shared/copy";

const display = Mona_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--mk-display",
  display: "swap",
});
const mono = Martian_Mono({
  subsets: ["latin"],
  variable: "--mk-mono",
  display: "swap",
});

export const metadata: Metadata = { title: "Mockup A: Split sheet" };

const MONO = "[font-family:var(--mk-mono)]";

/** Mockup A, "Split sheet": cream sheet with a wide black name on the left,
 *  a full-height cobalt panel on the right with the Character standing in it. */
export default function MockupA() {
  return (
    <div
      className={`${display.variable} ${mono.variable} mk-root min-h-svh [font-family:var(--mk-display)]`}
    >
      <div className="grid min-h-svh md:grid-cols-[minmax(0,1fr)_minmax(0,0.62fr)]">
        <div className="mk-on-cobalt mk-wipe relative h-[36svh] overflow-hidden bg-[var(--cobalt)] md:order-last md:h-auto">
          <Character className="mk-up absolute bottom-0 left-1/2 h-[94%] -translate-x-1/2 [--d:520ms] md:h-[86%]" />
        </div>

        <div className="flex flex-col px-6 pt-5 pb-6 md:px-12 md:pt-7 md:pb-8">
          <nav
            aria-label="Page"
            className={`${MONO} flex gap-6 text-[11px] tracking-[0.06em] uppercase`}
          >
            <a href="#systems" className="hover:text-[var(--cobalt)]">
              Systems
            </a>
            <a href={RESUME} download className="hover:text-[var(--cobalt)]">
              Résumé
            </a>
            <a href={`mailto:${EMAIL}`} className="hover:text-[var(--cobalt)]">
              Email
            </a>
          </nav>

          <h1
            className="mt-5 text-[clamp(3.2rem,min(8.6vw,17svh),9rem)] leading-[0.84] font-black tracking-[-0.02em] uppercase md:mt-auto"
            style={{ fontVariationSettings: '"wdth" 125' }}
          >
            <span className="mk-line">
              <span>Eitan</span>
            </span>
            <span className="mk-line">
              <span className="[--d:90ms]">Rafael</span>
            </span>
          </h1>

          <p className="mk-fade mt-6 text-2xl font-bold tracking-[-0.01em] [--d:300ms] md:text-[2rem]">
            {ROLE}
          </p>
          <p className="mk-fade mt-2 max-w-[40ch] text-lg leading-snug [--d:360ms] md:text-xl">
            {LEAD}
          </p>
          <ul
            className={`${MONO} mk-fade mt-4 space-y-1 text-[11.5px] leading-relaxed [--d:420ms]`}
          >
            {PROOF.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>

          <div className="mk-fade mt-7 flex flex-wrap items-center gap-x-7 gap-y-4 [--d:500ms]">
            <a
              href={`mailto:${EMAIL}`}
              className="inline-flex items-center gap-3 bg-[var(--cobalt)] px-6 py-3.5 text-lg font-bold text-[var(--paper)] transition-colors hover:bg-[var(--ink)]"
            >
              Email me
              <ArrowRight aria-hidden className="size-5" />
            </a>
            <a
              href={RESUME}
              download
              className="inline-flex items-center gap-2 border-b-2 border-current pb-0.5 text-lg font-bold transition-colors hover:text-[var(--cobalt)]"
            >
              Download résumé
              <ArrowDownToLine aria-hidden className="size-4.5" />
            </a>
          </div>

          <section
            id="systems"
            aria-label="Systems"
            className="mk-fade mt-8 border-t-2 border-[var(--ink)] pt-3 [--d:620ms]"
          >
            <p className={`${MONO} text-[10.5px] tracking-[0.06em] uppercase`}>
              {SYSTEMS_NOTE}
            </p>
            <ul className="mt-3 grid gap-x-6 gap-y-4 sm:grid-cols-3">
              {SYSTEMS.map((s) => (
                <li key={s.href}>
                  <Link href={s.href} className="group block">
                    <span className="flex items-start justify-between gap-2 leading-tight font-bold group-hover:text-[var(--cobalt)]">
                      {s.name}
                      <ArrowUpRight
                        aria-hidden
                        className="mt-0.5 size-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </span>
                    <span className="mt-1 block text-sm leading-snug text-[var(--ink)]/75">
                      {s.what}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
