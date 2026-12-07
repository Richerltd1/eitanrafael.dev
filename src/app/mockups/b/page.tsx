import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono, League_Gothic } from "next/font/google";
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

const display = League_Gothic({
  subsets: ["latin"],
  variable: "--mk-display",
  display: "swap",
});
const body = Geist({ subsets: ["latin"], variable: "--mk-body", display: "swap" });
const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--mk-mono",
  display: "swap",
});

export const metadata: Metadata = { title: "Mockup B: Name wall" };

const MONO = "[font-family:var(--mk-mono)]";

/** Mockup B, "Name wall": the whole sheet is cobalt, the name runs edge to
 *  edge in a condensed gothic, and the Character stands between the two
 *  words. A cream stub at the bottom carries the facts and the actions. */
export default function MockupB() {
  return (
    <div
      className={`${display.variable} ${body.variable} ${mono.variable} mk-root mk-on-cobalt flex min-h-svh flex-col bg-[var(--cobalt)] text-[var(--paper)] [font-family:var(--mk-body)]`}
    >
      <header className="relative z-10 flex items-center justify-between px-6 py-4 md:px-10">
        <nav
          aria-label="Page"
          className={`${MONO} flex gap-6 text-[12px] tracking-[0.08em] uppercase`}
        >
          <a href="#systems" className="hover:underline">
            Systems
          </a>
          <a href={RESUME} download className="hover:underline">
            Résumé
          </a>
          <a href={`mailto:${EMAIL}`} className="hover:underline">
            Email
          </a>
        </nav>
      </header>

      <div className="relative min-h-[48svh] flex-1">
        <h1 className="relative z-0 flex flex-col px-6 pt-2 text-[clamp(4rem,22vw,9rem)] leading-[0.82] tracking-[0.005em] uppercase [font-family:var(--mk-display)] md:absolute md:inset-x-0 md:top-1/2 md:-translate-y-1/2 md:flex-row md:justify-between md:px-10 md:pt-0 md:text-[min(17vw,30svh)]">
          <span className="mk-line">
            <span>Eitan</span>
          </span>
          <span className="mk-line">
            <span className="[--d:110ms]">Rafael</span>
          </span>
        </h1>
        <Character className="mk-up absolute right-3 bottom-0 z-10 h-[88%] [--d:420ms] md:right-auto md:left-1/2 md:h-[104%] md:-translate-x-1/2" />
      </div>

      <div className="relative z-20 bg-[var(--paper)] text-[var(--ink)]">
        <div className="mk-fade grid gap-5 px-6 py-6 [--d:300ms] md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] md:items-start md:gap-10 md:px-10">
          <div>
            <p className="text-2xl leading-tight font-bold tracking-[-0.015em]">
              {ROLE}
            </p>
            <p className="mt-2 max-w-[46ch] text-[17px] leading-snug">{LEAD}</p>
          </div>
          <ul className={`${MONO} space-y-1.5 text-[12.5px] leading-snug md:pt-1.5`}>
            {PROOF.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 md:flex-col md:items-stretch">
            <a
              href={`mailto:${EMAIL}`}
              className="inline-flex items-center justify-between gap-3 bg-[var(--cobalt)] px-5 py-3 font-semibold text-[var(--paper)] transition-colors hover:bg-[var(--ink)]"
            >
              Email me
              <ArrowRight aria-hidden className="size-4.5" />
            </a>
            <a
              href={RESUME}
              download
              className="inline-flex items-center justify-between gap-3 border-2 border-[var(--ink)] px-5 py-2.5 font-semibold transition-colors hover:bg-[var(--ink)] hover:text-[var(--paper)]"
            >
              Download résumé
              <ArrowDownToLine aria-hidden className="size-4.5" />
            </a>
          </div>
        </div>

        <section
          id="systems"
          aria-label="Systems"
          className="mk-fade grid border-t-2 border-[var(--ink)] [--d:420ms] md:grid-cols-[13rem_repeat(3,minmax(0,1fr))]"
        >
          <p
            className={`${MONO} px-6 pt-3 text-[11px] leading-snug tracking-[0.06em] uppercase md:px-10 md:py-3 md:pr-4`}
          >
            {SYSTEMS_NOTE}
          </p>
          {SYSTEMS.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className="group flex items-start justify-between gap-3 px-6 py-3 transition-colors hover:bg-[var(--cobalt)] hover:text-[var(--paper)] md:border-l-2 md:border-[var(--ink)] md:px-5"
            >
              <span>
                <span className="block leading-tight font-semibold">
                  {s.name}
                </span>
                <span className="mt-0.5 block text-sm leading-snug opacity-75">
                  {s.what}
                </span>
              </span>
              <ArrowUpRight aria-hidden className="mt-0.5 size-4 shrink-0" />
            </Link>
          ))}
        </section>
      </div>
    </div>
  );
}
