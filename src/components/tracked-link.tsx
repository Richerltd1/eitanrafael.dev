"use client";

import { track } from "@vercel/analytics";

type TrackedLinkProps = {
  href: string;
  /** Event name sent to analytics when the link is used. */
  event: string;
  /** Extra event properties, e.g. { channel: "linkedin" }. */
  data?: Record<string, string>;
  download?: boolean;
  external?: boolean;
  className?: string;
  children: React.ReactNode;
};

/**
 * An <a> that reports its use. Exists because the pages are server
 * components — they can't attach onClick, and swapping a whole section to a
 * client component for four links would be the tail wagging the dog.
 *
 * Analytics never gates navigation: track() queues a beacon and the browser
 * navigates immediately — no delay, and a blocked tracker loses the event,
 * not the click.
 */
export function TrackedLink({
  href,
  event,
  data,
  download,
  external,
  className,
  children,
}: TrackedLinkProps) {
  return (
    <a
      href={href}
      download={download}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className={className}
      onClick={() => track(event, data)}
    >
      {children}
    </a>
  );
}
