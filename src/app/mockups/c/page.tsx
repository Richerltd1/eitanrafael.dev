import type { Metadata } from "next";
import Link from "next/link";
import { Azeret_Mono, Schibsted_Grotesk } from "next/font/google";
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

const display = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--mk-display",
  display: "swap",
});
const mono = Azeret_Mono({
  subsets: ["latin"],
  variable: "--mk-mono",
  display: "swap",
});

export const metadata: Metadata = { title: "Mockup C: Big face" };

const MONO = "[font-family:var(--mk-mono)]";

/** Mockup C, "Big face": a Swiss grid on cream. A cobalt square holds the
 *  Character cropped to head and shoulders, big enough that his blink and
 *  his eyes following the cursor are the first thing you notice. */
export default function MockupC() {
  return (
    <div
      className={`${display.variable} ${mono.variable} mk-root flex min-h-svh flex-col [font-family:var(--mk-display)]`}
    >
      <header className="flex items-center justify-between border-b-2 border-[var(--ink)] px-6 py-3 md:px-10">
        <span className="font-black tracking-[-0.01em]">Eitan Rafael</span>
        <nav
          aria-label="Page"
          className={`${MONO} flex gap-5 text-[11px] tracking-[0.04em] uppercase`}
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
      </header>

      <main className="grid flex-1 md:grid-cols-[minmax(0,1fr)_min(44vw,calc(100svh-13.5rem))]">
        <div className="mk-on-cobalt mk-wipe relative aspect-[5/4] overflow-hidden bg-[var(--cobalt)] md:order-last md:aspect-auto md:border-l-2 md:border-[var(--ink)]">
          <Character
            className="absolute inset-0 size-full"
            crop={{ x: 120, y: 2, w: 377, h: 377 }}
            breathe={1.004}
            pixelated
          />
        </div>

        <div className="flex flex-col justify-between gap-8 px-6 pt-6 pb-7 md:px-10 md:pt-8">
          <h1 className="text-[clamp(3.6rem,9.4vw,9.5rem)] leading-[0.86] font-black tracking-[-0.035em]">
            <span className="mk-line">
              <span>Eitan</span>
            </span>
            <span className="mk-line">
              <span className="[--d:90ms]">Rafael</span>
            </span>
          </h1>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-10">
            <div className="mk-fade [--d:300ms]">
              <p className="text-[1.75rem] leading-tight font-extrabold tracking-[-0.02em]">
                {ROLE}
              </p>
              <p className="mt-2 max-w-[42ch] text-lg leading-snug">{LEAD}</p>
            </div>
            <div className="mk-fade flex flex-col gap-5 [--d:380ms]">
              <ul className={`${MONO} space-y-1.5 text-[12px] leading-snug`}>
                {PROOF.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <a
                  href={`mailto:${EMAIL}`}
                  className="inline-flex items-center gap-3 bg-[var(--cobalt)] px-5 py-3 font-bold text-[var(--paper)] transition-colors hover:bg-[var(--ink)]"
                >
                  Email me
                  <ArrowRight aria-hidden className="size-4.5" />
                </a>
                <a
                  href={RESUME}
                  download
                  className="inline-flex items-center gap-2 border-b-2 border-current pb-0.5 font-bold transition-colors hover:text-[var(--cobalt)]"
                >
                  Download résumé
                  <ArrowDownToLine aria-hidden className="size-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>

      <section
        id="systems"
        aria-label="Systems"
        className="mk-fade grid border-t-2 border-[var(--ink)] [--d:480ms] md:grid-cols-3"
      >
        <p
          className={`${MONO} border-b-2 border-[var(--ink)] px-6 py-2 text-[10.5px] tracking-[0.05em] uppercase md:col-span-3 md:px-10`}
        >
          {SYSTEMS_NOTE}
        </p>
        {SYSTEMS.map((s, i) => (
          <Link
            key={s.href}
            href={s.href}
            className={`group flex items-start justify-between gap-3 px-6 py-3.5 transition-colors hover:bg-[var(--cobalt)] hover:text-[var(--paper)] md:px-10 ${i > 0 ? "border-t-2 border-[var(--ink)] md:border-t-0 md:border-l-2" : ""}`}
          >
            <span>
              <span className="block text-lg leading-tight font-extrabold tracking-[-0.01em]">
                {s.name}
              </span>
              <span className="mt-0.5 block text-sm leading-snug opacity-75">
                {s.what}
              </span>
            </span>
            <ArrowUpRight aria-hidden className="mt-1 size-4.5 shrink-0" />
          </Link>
        ))}
      </section>
    </div>
  );
}
