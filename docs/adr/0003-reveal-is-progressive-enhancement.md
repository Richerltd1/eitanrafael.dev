# Scroll-reveal hides content only via JS, never in server HTML

The scroll-reveal animation originally shipped `opacity-0` in the server
HTML, with JS + IntersectionObserver responsible for making content visible.
That is the tutorial-standard implementation, and it is backwards: the page's
visitors are recruiters opening the link inside WhatsApp/LinkedIn in-app
webviews — the same embedded-browser class where we measured
hydration-scheduled work being silently frozen (see the rAF watchdog in
`hero-portrait.tsx`). In such an environment, everything below the hero was
permanently invisible. A full-page mobile audit on 2026-08-07 showed the home
page as a hero followed by thousands of pixels of blank void.

Decided: the server always ships content visible. After hydration, `Reveal`
stamps `data-hidden` only on elements still below the viewport, and the
`data-hidden:*` utilities animate the removal as they scroll in. Every
environment's worst case is now "no animation"; no environment's worst case
is "no content".

## Consequences

- Do not reintroduce static `opacity-0`/`translate-y` on `data-reveal`
  elements — that quietly restores the blank-page failure mode. The
  regression test loads the site with JavaScript disabled and asserts the
  below-fold sections are visible.
- Full-page screenshot tools that run JS but do not scroll will show
  below-fold reveal elements hidden. That is an artifact of the capture
  method, not a defect — verify with JS disabled or by scrolling.
