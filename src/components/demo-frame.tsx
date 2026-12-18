"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { track } from "@vercel/analytics";
import { ArrowUpRight, Check, Play } from "lucide-react";
import { isDemoMessage, type GuideStep } from "@/lib/demo-guide";
import { cn } from "@/lib/utils";

type DemoFrameProps = {
  /** Route of the demo, e.g. "/demo/command-center". */
  src: string;
  /** System handle shown in the frame's address bar. */
  handle: string;
  note: string;
  /** What the demo exists to prove, as steps the frame can perform. */
  guide?: GuideStep[];
};

function runStep(frame: HTMLIFrameElement | null, step: string) {
  frame?.contentWindow?.postMessage(
    { type: "demo:run", step },
    window.location.origin,
  );
}

function reducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Boots a demo on click rather than on page load.
 *
 * The demos are real routes in this app, so the iframe is same-origin and
 * needs no CSP negotiation. Loading on click keeps the case study fast and
 * means a visitor who never clicks never pays for the demo.
 *
 * The frame is sized to the screen, not to a fixed ratio, so the whole demo
 * (address bar, guide and app) is in view at once and there is never a page
 * scroll fighting the demo's own.
 *
 * In place from `lg:` up only: these dashboards collapse their own sidebars
 * below 1024px, so a smaller frame shows a degraded version of the thing it
 * is meant to prove. Below that, the demo opens in its own tab.
 *
 * The frame is drawn in the poster world (hard ink edges, a cobalt slab
 * over a still of the demo); the demo inside keeps its own dark look.
 */
export function DemoFrame({ src, handle, note, guide = [] }: DemoFrameProps) {
  const [booted, setBooted] = useState(false);
  const [done, setDone] = useState<string[]>([]);
  const figureRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  /** A step asked for before the demo was listening. */
  const pending = useRef<string | null>(null);
  const ready = useRef(false);

  useEffect(() => {
    function onMessage(e: MessageEvent) {
      const demo = frameRef.current?.contentWindow;
      if (e.origin !== window.location.origin || !demo || e.source !== demo)
        return;
      if (!isDemoMessage(e.data)) return;
      if (e.data.type === "demo:ready") {
        ready.current = true;
        if (pending.current) {
          runStep(frameRef.current, pending.current);
          pending.current = null;
        }
      } else if (e.data.type === "demo:done") {
        const step = e.data.step;
        setDone((d) => (d.includes(step) ? d : [...d, step]));
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  function bringIntoView() {
    figureRef.current?.scrollIntoView({
      block: "start",
      behavior: reducedMotion() ? "auto" : "smooth",
    });
  }

  function boot(mode: string) {
    // The single most meaningful signal this site produces: a visitor chose
    // to actually run one of the systems.
    track("Demo Launch", { demo: handle, mode });
    ready.current = false;
    setBooted(true);
    bringIntoView();
  }

  function showMe(step: string) {
    track("Demo Guide", { demo: handle, step });
    if (!booted) {
      pending.current = step;
      boot("guide");
    } else if (ready.current) {
      runStep(frameRef.current, step);
      bringIntoView();
    } else {
      pending.current = step;
    }
  }

  const activeIndex = guide.findIndex((s) => !done.includes(s.id));

  return (
    <figure id="demo" ref={figureRef} className="scroll-mt-4">
      <div className="border-2 border-ink">
        {/* Address bar. Shows the real route, because it is the real route. */}
        <div className="flex items-center gap-3 bg-ink px-4 py-2.5 text-paper">
          <code className="truncate font-geist-mono text-xs text-paper/70">
            eitanrafael.vercel.app<span className="text-paper">{src}</span>
          </code>
          <a
            href={src}
            target="_blank"
            rel="noreferrer"
            onClick={() => track("Demo Launch", { demo: handle, mode: "tab" })}
            className="ml-auto flex shrink-0 items-center gap-1 font-geist-mono text-xs tracking-[0.08em] uppercase hover:underline"
          >
            Open in a tab
            <ArrowUpRight aria-hidden className="size-3.5" />
          </a>
        </div>

        {/* The guide: what this demo proves, one click per claim. Each step
            can be performed for the visitor, and also ticks itself off when
            the visitor does it by hand inside the demo. */}
        {guide.length > 0 && (
          <ol
            aria-label="What this demo shows"
            className="hidden border-b-2 border-ink bg-paper text-ink lg:grid"
            style={{ gridTemplateColumns: `repeat(${guide.length}, minmax(0, 1fr))` }}
          >
            {guide.map((step, i) => {
              const isDone = done.includes(step.id);
              const isActive = i === activeIndex;
              return (
                <li
                  key={step.id}
                  className={cn(
                    "flex items-center gap-4 px-5 py-3.5",
                    i > 0 && "border-l-2 border-ink",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-8 shrink-0 place-items-center border-2 font-geist-mono text-sm transition-colors duration-200 motion-reduce:transition-none",
                      isDone
                        ? "border-ink bg-ink text-paper"
                        : isActive
                          ? "border-cobalt bg-cobalt text-paper"
                          : "border-ink text-ink",
                    )}
                  >
                    {isDone ? (
                      <Check aria-label="Done" className="size-4" />
                    ) : (
                      i + 1
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] leading-tight font-semibold">
                      {step.title}
                    </span>
                    <span className="mt-1 block text-[13px] leading-snug text-ink-soft">
                      {step.detail}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => showMe(step.id)}
                    className={cn(
                      "shrink-0 border-2 px-4 py-2 text-sm font-semibold transition-colors duration-200 motion-reduce:transition-none",
                      isActive
                        ? "on-cobalt border-cobalt bg-cobalt text-paper hover:border-ink hover:bg-ink"
                        : "border-ink text-ink hover:bg-ink hover:text-paper",
                    )}
                  >
                    {isDone ? "Show again" : "Show me"}
                  </button>
                </li>
              );
            })}
          </ol>
        )}

        {/* Desktop: boot the demo in place, sized so the whole frame fits
            the screen. */}
        <div
          className={cn(
            "relative hidden h-[min(calc(100svh-11rem),58vw)] min-h-[30rem] lg:block",
            // The page colour of the app inside, so loading never flashes.
            handle === "richertask" ? "bg-[#fafafa]" : "bg-[#090c10]",
          )}
        >
          {booted ? (
            <iframe
              ref={frameRef}
              src={src}
              title={`${handle} demo`}
              className="size-full border-0"
              sandbox="allow-scripts allow-same-origin"
            />
          ) : (
            <button
              type="button"
              onClick={() => boot("inline")}
              className="group relative block size-full cursor-pointer text-left"
            >
              {/* A still of the real demo, captured by
                  scripts/demo-previews/capture.mjs, so the frame shows what
                  will load instead of an empty colour field. */}
              <Image
                src={`/demo-previews/${handle}.webp`}
                alt=""
                fill
                sizes="(min-width: 1024px) 92vw, 1px"
                className="object-cover object-top"
              />
              <span className="on-cobalt absolute bottom-0 left-0 flex items-end gap-5 bg-cobalt p-6 pr-9 text-paper transition-colors duration-200 group-hover:bg-paper group-hover:text-ink motion-reduce:transition-none">
                <span className="flex size-16 shrink-0 items-center justify-center bg-paper text-cobalt transition-colors duration-200 group-hover:bg-cobalt group-hover:text-paper motion-reduce:transition-none">
                  <Play aria-hidden className="size-7 fill-current" />
                </span>
                <span className="flex flex-col gap-2">
                  <span className="font-gothic text-[clamp(2.75rem,4.6vw,4.75rem)] leading-[0.85] uppercase">
                    Start the demo
                  </span>
                  <span className="font-geist-mono text-xs tracking-[0.08em] text-mist uppercase group-hover:text-ink-soft">
                    Loads here, on synthetic data
                  </span>
                </span>
              </span>
            </button>
          )}
        </div>

        {/* Below lg: a dense dashboard in a narrow frame is unusable. */}
        <a
          href={src}
          target="_blank"
          rel="noreferrer"
          onClick={() =>
            track("Demo Launch", { demo: handle, mode: "mobile-tab" })
          }
          className="on-cobalt flex flex-col items-start gap-3 bg-cobalt px-6 py-10 text-paper lg:hidden"
        >
          <span className="flex items-start gap-2 font-gothic text-5xl leading-[0.9] uppercase">
            Open the demo in a new tab
            <ArrowUpRight aria-hidden className="mt-1 size-8 shrink-0" />
          </span>
          <span className="max-w-xs text-[15px] leading-snug text-mist">
            It is a desktop dashboard, so it needs a wider screen than this one.
          </span>
        </a>
      </div>

      <figcaption className="mt-3 max-w-[80ch] font-geist-mono text-xs leading-relaxed text-ink-soft">
        {note}
      </figcaption>
    </figure>
  );
}
