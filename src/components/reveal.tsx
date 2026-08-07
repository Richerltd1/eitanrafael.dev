"use client";

import { useEffect } from "react";

/**
 * Scroll-reveal as a progressive enhancement.
 *
 * The server HTML ships every `[data-reveal]` element FULLY VISIBLE. On
 * hydration this script stamps `data-hidden` only on elements still below
 * the viewport, then removes it as they scroll in — which is what the
 * `data-hidden:*` utility classes animate.
 *
 * This inversion is the whole point: the original implementation shipped
 * `opacity-0` from the server and needed JS + IntersectionObserver to make
 * content visible. Recruiters open this site inside WhatsApp/LinkedIn in-app
 * webviews — the exact environment class where hydration-scheduled work has
 * been observed to freeze silently — and there the page below the fold was
 * permanently blank. Now the failure mode of every environment is "no
 * animation", never "no content". See docs/adr/0003.
 */
export function Reveal() {
  useEffect(() => {
    // Reduced motion: no hiding, no animation, nothing to do.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const els = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.removeAttribute("data-hidden");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );

    els.forEach((el) => {
      const rect = el.getBoundingClientRect();
      // Only elements comfortably below the viewport get hidden — they are
      // not visible to the user at this moment, so there is no flash. An
      // element already on screen (or above, after an anchor jump) stays put.
      if (rect.top > window.innerHeight * 0.95) {
        el.setAttribute("data-hidden", "");
        io.observe(el);
      }
    });

    return () => io.disconnect();
  }, []);

  return null;
}
