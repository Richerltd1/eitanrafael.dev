"use client";

import { useState } from "react";
import { track } from "@vercel/analytics";
import { ArrowUpRight, Play } from "lucide-react";

type DemoFrameProps = {
  /** Route of the demo, e.g. "/demo/command-center". */
  src: string;
  /** System handle shown in the frame's address bar. */
  handle: string;
  note: string;
};

/**
 * Boots a demo on click rather than on page load.
 *
 * The demos are real routes in this app, so the iframe is same-origin and
 * needs no CSP negotiation. Loading on click keeps the case study fast and
 * means a visitor who never clicks never pays for the demo.
 *
 * In place from `lg:` up only: these dashboards collapse their own sidebars
 * below 1024px, so a smaller frame shows a degraded version of the thing it
 * is meant to prove. Below that, the demo opens in its own tab.
 *
 * The frame is drawn in the poster world (hard ink edges, cobalt facade);
 * the demo inside keeps its own dark dashboard look.
 */
export function DemoFrame({ src, handle, note }: DemoFrameProps) {
  const [booted, setBooted] = useState(false);

  return (
    <figure id="demo" className="scroll-mt-6">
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

        {/* Desktop: boot the demo in place. */}
        <div className="relative hidden aspect-16/10 bg-[#090c10] lg:block">
          {booted ? (
            <iframe
              src={src}
              title={`${handle} demo`}
              loading="lazy"
              className="size-full border-0"
              sandbox="allow-scripts allow-same-origin"
            />
          ) : (
            <button
              type="button"
              onClick={() => {
                // The single most meaningful signal this site produces: a
                // visitor chose to actually run one of the systems.
                track("Demo Launch", { demo: handle, mode: "inline" });
                setBooted(true);
              }}
              className="on-cobalt group flex size-full cursor-pointer flex-col items-center justify-center gap-6 bg-cobalt text-paper"
            >
              <span className="flex size-20 items-center justify-center bg-paper text-cobalt transition-transform duration-300 ease-out group-hover:scale-110 motion-reduce:transition-none">
                <Play aria-hidden className="size-8 fill-cobalt" />
              </span>
              <span className="font-gothic text-[clamp(3rem,6vw,6rem)] leading-none uppercase">
                Start the demo
              </span>
              <span className="font-geist-mono text-xs tracking-[0.08em] text-mist uppercase">
                Loads here, on synthetic data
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
