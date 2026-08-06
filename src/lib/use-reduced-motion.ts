"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * Whether the visitor has asked for reduced motion, tracked live.
 *
 * Tailwind's `motion-reduce:` variant covers CSS, but looping motion driven
 * from JavaScript — animated graph edges, timed transcript playback — has to
 * consult the preference directly.
 *
 * useSyncExternalStore rather than useEffect + setState: this is external
 * state, and setting state in an effect body fails lint here.
 */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false, // server render: assume motion is fine, CSS handles the rest
  );
}
