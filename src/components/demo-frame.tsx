"use client";

import { useState } from "react";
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
 * The demos are real routes in this app, so the iframe is same-origin and needs
 * no CSP negotiation. Loading on click keeps the case study fast to read and
 * means a visitor who never clicks never pays for the demo.
 *
 * Below lg the iframe is replaced by a new-tab link: these are dense desktop
 * dashboards, and squeezing one into a phone-width frame is worse than honest.
 */
export function DemoFrame({ src, handle, note }: DemoFrameProps) {
  const [booted, setBooted] = useState(false);

  return (
    /* The case study is a narrow prose column, but these are dense desktop
       dashboards — at 768px their own sidebars collapse. So the frame breaks
       out of the column and centres itself on the viewport instead. */
    <figure className="relative left-1/2 my-12 w-[min(1200px,92vw)] -translate-x-1/2">
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        {/* Address bar. Shows the real route, because it is the real route. */}
        <div className="flex items-center gap-3 border-b border-border bg-background/60 px-4 py-2.5">
          <div className="flex gap-1.5" aria-hidden>
            <span className="size-2.5 rounded-full bg-fault/60" />
            <span className="size-2.5 rounded-full bg-warn/60" />
            <span className="size-2.5 rounded-full bg-healthy/60" />
          </div>
          <code className="truncate font-mono text-xs text-muted-foreground">
            eitanrafael.dev<span className="text-foreground">{src}</span>
          </code>
          <a
            href={src}
            target="_blank"
            rel="noreferrer"
            className="ml-auto flex shrink-0 items-center gap-1 font-mono text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-healthy hover:underline"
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
              onClick={() => setBooted(true)}
              className="group size-full cursor-pointer bg-[radial-gradient(circle_at_50%_40%,rgba(63,214,168,0.09),transparent_60%)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-healthy"
            >
              <span className="flex flex-col items-center gap-4">
                <span className="flex size-14 items-center justify-center rounded-full border border-healthy/40 bg-healthy/10 transition-transform duration-300 group-hover:scale-110">
                  <Play className="size-5 fill-healthy text-healthy" />
                </span>
                <span className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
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
          className="flex flex-col items-center gap-3 px-6 py-14 text-center lg:hidden"
        >
          <span className="flex size-12 items-center justify-center rounded-full border border-healthy/40 bg-healthy/10">
            <ArrowUpRight className="size-5 text-healthy" />
          </span>
          <span className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
            Open the demo in a new tab
          </span>
          <span className="max-w-xs text-sm text-muted-foreground">
            It is a desktop dashboard, so it needs a wider screen than this one.
          </span>
        </a>
      </div>

      <figcaption className="mt-3 font-mono text-xs leading-relaxed text-muted-foreground">
        {note}
      </figcaption>
    </figure>
  );
}
