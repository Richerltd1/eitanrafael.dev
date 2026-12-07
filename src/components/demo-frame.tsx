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
 * The handoff specifies the facade from `md:` up. We use `lg:` instead: these
 * dashboards collapse their own sidebars below 1024px, so a frame between
 * 768 and 1024 shows a degraded version of the thing it is meant to prove.
 */
export function DemoFrame({ src, handle, note }: DemoFrameProps) {
  const [booted, setBooted] = useState(false);

  return (
    /* The case study is a narrow prose column, but these are dense desktop
       dashboards — the frame breaks out and centres on the viewport. */
    <figure
      id="demo"
      className="relative left-1/2 my-14 w-[min(1200px,92vw)] -translate-x-1/2 scroll-mt-8"
    >
      <div className="overflow-hidden rounded-xl border border-ink-800 bg-ink-900">
        {/* Address bar. Shows the real route, because it is the real route.
            Window dots are ink tones — status colours stay meaning-bearing. */}
        <div className="flex items-center gap-3 border-b border-ink-800 bg-ink-950/60 px-4 py-2.5">
          <div aria-hidden className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-ink-700" />
            <span className="size-2.5 rounded-full bg-ink-700" />
            <span className="size-2.5 rounded-full bg-ink-600" />
          </div>
          <code className="truncate font-mono text-xs text-faint">
            eitanrafael.vercel.app<span className="text-fg">{src}</span>
          </code>
          <a
            href={src}
            target="_blank"
            rel="noreferrer"
            onClick={() => track("Demo Launch", { demo: handle, mode: "tab" })}
            className="ml-auto flex shrink-0 items-center gap-1 font-mono text-xs text-faint transition-colors hover:text-brand"
          >
            open
            <ArrowUpRight className="size-3" />
          </a>
        </div>

        {/* Desktop: boot the demo in place. */}
        <div className="relative hidden aspect-16/10 lg:block">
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
              className="group size-full cursor-pointer bg-[radial-gradient(circle_at_50%_40%,rgba(201,241,88,0.10),transparent_60%)]"
            >
              <span className="flex flex-col items-center gap-4">
                <span className="flex size-14 items-center justify-center rounded-full border border-brand/40 bg-brand/10 transition-transform duration-300 group-hover:scale-110">
                  <Play className="size-5 fill-brand text-brand" />
                </span>
                <span className="font-mono text-xs tracking-[0.2em] text-subtle uppercase">
                  Start the demo
                </span>
              </span>
            </button>
          )}
        </div>

        {/* Mobile: a dense dashboard in a phone-width frame is unusable. */}
        <a
          href={src}
          target="_blank"
          rel="noreferrer"
          onClick={() =>
            track("Demo Launch", { demo: handle, mode: "mobile-tab" })
          }
          className="flex flex-col items-center gap-3 px-6 py-14 text-center lg:hidden"
        >
          <span className="flex size-12 items-center justify-center rounded-full border border-brand/40 bg-brand/10">
            <ArrowUpRight className="size-5 text-brand" />
          </span>
          <span className="font-mono text-xs tracking-[0.2em] text-subtle uppercase">
            Open the demo in a new tab
          </span>
          <span className="max-w-xs text-sm text-faint">
            It is a desktop dashboard, so it needs a wider screen than this one.
          </span>
        </a>
      </div>

      <figcaption className="mt-3 font-mono text-xs leading-relaxed text-faint">
        {note}
      </figcaption>
    </figure>
  );
}
