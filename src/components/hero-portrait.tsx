"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";

const FACE_COUNT = 7;
/**
 * WebP at q90 rather than the source PNGs: 46KB each instead of 830KB, at
 * 45dB PSNR (imperceptible). The originals were 5.6MB for the set, on the one
 * page that has to look competently built.
 */
const FACES = Array.from(
  { length: FACE_COUNT },
  (_, i) => `/portraits/portrait-${i}.webp`,
);

/** The big grin — hero default and the post-grab relief flash. */
const FACE_GRIN = 1;
/** Hand on chin, concerned brows. Worn when a grab goes on too long. */
const FACE_WORRIED = 3;
/** Wink + OK sign. The double-click acknowledgement. */
const FACE_WINK = 4;
/** Wide eyes, open mouth. Worn while being grabbed. */
const FACE_SURPRISED = 6;

/** Holding him longer than this earns the worried face. */
const LONG_HOLD_MS = 3000;

/** Everything the grab interaction mutates, in one place. */
type GrabState = {
  grabbing: boolean;
  /** True from pointerdown until the relief sequence finishes — while set,
   *  the section observer and the idle wink keep their hands off the face. */
  active: boolean;
  phase: "idle" | "held" | "spring";
  dragX: number;
  dragY: number;
  vX: number;
  vY: number;
  tX: number;
  tY: number;
  sX: number;
  sY: number;
  /** When the current hold started, for the long-hold reaction. */
  heldAt: number;
  /** Smoothed pointer velocity, seeds the fling on release. */
  pvX: number;
  pvY: number;
  lastMX: number;
  lastMY: number;
  lastMT: number;
  /** Drag bounds derived from the card's rest position, so he can reach
   *  every viewport edge no matter where he lives on the page. */
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  /** Shake detection: sign of the last meaningful horizontal move, how many
   *  direction reversals in the current burst, and when the last one was. */
  shakeSign: number;
  shakeCount: number;
  shakeAt: number;
  /** How far from home he was released — a big drop earns a landing bounce. */
  dropDist: number;
  /** True while a face ceremony (wink, slot machine) owns the face — the
   *  settle branch must not schedule the grab-relief arc over it. */
  ceremony: boolean;
  /** Tap streak for the five-click slot machine. */
  downCX: number;
  downCY: number;
  holdMoved: number;
  tapCount: number;
  lastTapAt: number;
};

/**
 * The pixel-art portrait card from the design handoff.
 *
 * Behaviours, all opt-out under prefers-reduced-motion:
 *  - the face swaps to match whichever `[data-face]` section is most visible
 *  - the card glides down the page on a rAF loop, with a small momentum tilt
 *  - over the work section it collapses to a face-only box parked in the gutter
 *  - the figure can be grabbed (fine pointers only): he goes wide-eyed, dangles
 *    with the drag, glides back on release, then flashes a relieved grin;
 *    shaking him or holding him too long earns the worried face, a long drop
 *    lands with a squash-bounce, a double-click gets the wink + OK, and five
 *    quick clicks spin the face like a slot reel that pays out on the grin
 *
 * All grab state lives in refs and the pointer handlers are React props, so
 * the rAF loop and the handlers can never end up in different effect
 * closures — which is exactly the bug this replaced.
 */
export function HeroPortrait() {
  const cardRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const titlebarRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLSpanElement>(null);
  const [missing, setMissing] = useState(false);

  const faceRef = useRef(FACE_GRIN);
  const lastSectionFaceRef = useRef(FACE_GRIN);
  const grabRef = useRef<GrabState>({
    grabbing: false,
    active: false,
    phase: "idle",
    dragX: 0,
    dragY: 0,
    vX: 0,
    vY: 0,
    tX: 0,
    tY: 0,
    sX: 0,
    sY: 0,
    heldAt: 0,
    pvX: 0,
    pvY: 0,
    lastMX: 0,
    lastMY: 0,
    lastMT: 0,
    minX: 0,
    maxX: 0,
    minY: 0,
    maxY: 0,
    shakeSign: 0,
    shakeCount: 0,
    shakeAt: 0,
    dropDist: 0,
    ceremony: false,
    downCX: 0,
    downCY: 0,
    holdMoved: 0,
    tapCount: 0,
    lastTapAt: 0,
  });
  const seqTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  /** One analytics event per page view — the fact someone played with him,
   *  not a firehose of every subsequent grab. */
  const grabTrackedRef = useRef(false);
  /** Bridge to the effect's loop: lets event handlers revive a stalled loop.
   *  Some embedded browsers freeze timers and rAF callbacks that were
   *  scheduled during hydration (they never fire, ever) while anything
   *  scheduled later runs fine — so every real user interaction re-seeds. */
  const loopCtlRef = useRef<{ ensure: () => void } | null>(null);

  const applyFace = (i: number) => {
    faceRef.current = i;
    if (imgRef.current) imgRef.current.src = FACES[i];
  };

  // --- grab handlers (React props on the img, state in refs) ---------------

  const beginGrab = (e: React.PointerEvent<HTMLImageElement>) => {
    if (e.button !== 0) return;
    // Fine pointers only: touch has no cursor (the gag IS the cursor), and a
    // figure that swallows scroll on a phone reads as breakage, not fun.
    if (!window.matchMedia("(pointer: fine)").matches) return;

    loopCtlRef.current?.ensure();
    if (!grabTrackedRef.current) {
      grabTrackedRef.current = true;
      track("Portrait Grab");
    }
    const g = grabRef.current;
    seqTimersRef.current.forEach(clearTimeout);
    seqTimersRef.current.length = 0;
    g.grabbing = true;
    g.active = true;
    g.phase = "held";
    g.sX = e.clientX - g.dragX;
    g.sY = e.clientY - g.dragY;
    g.heldAt = Date.now();
    g.pvX = 0;
    g.pvY = 0;
    g.shakeSign = 0;
    g.shakeCount = 0;
    g.dropDist = 0;
    // A new grab always evicts a running ceremony (wink / slot machine).
    g.ceremony = false;
    g.downCX = e.clientX;
    g.downCY = e.clientY;
    g.holdMoved = 0;
    g.lastMX = e.clientX;
    g.lastMY = e.clientY;
    g.lastMT = performance.now();

    // Bounds from the card's REST position (current rect minus current drag),
    // not a fixed offset cap. The old ±half-viewport clamp meant the card —
    // which rests on the right — could never reach the left edge.
    const card = cardRef.current;
    if (card) {
      const rect = card.getBoundingClientRect();
      const restLeft = rect.left - g.dragX;
      const restTop = rect.top - g.dragY;
      const pad = 8;
      g.minX = -(restLeft + rect.width) + pad + 40; // keep a 40px sliver visible
      g.maxX = window.innerWidth - restLeft - pad - 40;
      g.minY = -(restTop + rect.height) + pad + 40;
      g.maxY = window.innerHeight - restTop - pad - 40;
    }
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic events carry no live pointer id; capture is a nicety
      // (keeps the drag when the cursor outruns him), not a requirement.
    }
    applyFace(FACE_SURPRISED);
    // He can't bob while he's being held.
    e.currentTarget.style.animationPlayState = "paused";
    // Page-wide fist so the cursor doesn't flicker when it outruns him.
    document.body.style.cursor = "grabbing";
    document.body.style.userSelect = "none";
    e.preventDefault();
  };

  const moveGrab = (e: React.PointerEvent<HTMLImageElement>) => {
    const g = grabRef.current;
    if (!g.grabbing) return;
    // Clamped to the viewport (minus a visible sliver) so he can reach every
    // edge but can't be lost off-screen.
    g.tX = Math.max(g.minX, Math.min(g.maxX, e.clientX - g.sX));
    g.tY = Math.max(g.minY, Math.min(g.maxY, e.clientY - g.sY));

    g.holdMoved = Math.max(
      g.holdMoved,
      Math.hypot(e.clientX - g.downCX, e.clientY - g.downCY),
    );

    // Shake detection: four quick direction reversals and he's had enough —
    // the worried face arrives without waiting out the long hold.
    const dx = e.clientX - g.lastMX;
    if (Math.abs(dx) > 4) {
      const at = Date.now();
      if (at - g.shakeAt > 600) g.shakeCount = 0;
      const sign = dx > 0 ? 1 : -1;
      if (g.shakeSign !== 0 && sign !== g.shakeSign) {
        g.shakeCount += 1;
        g.shakeAt = at;
      }
      g.shakeSign = sign;
      if (g.shakeCount >= 4 && faceRef.current === FACE_SURPRISED) {
        applyFace(FACE_WORRIED);
      }
    }

    // Smoothed pointer velocity (px/frame at ~60fps) — seeds the fling.
    const now = performance.now();
    const dt = Math.max(1, now - g.lastMT);
    g.pvX = g.pvX * 0.8 + ((e.clientX - g.lastMX) / dt) * 16.7 * 0.2;
    g.pvY = g.pvY * 0.8 + ((e.clientY - g.lastMY) / dt) * 16.7 * 0.2;
    g.lastMX = e.clientX;
    g.lastMY = e.clientY;
    g.lastMT = now;
  };

  /** Ends a ceremony: hands the face back and lets the bob resume. */
  const handBack = (g: GrabState) => {
    g.ceremony = false;
    g.active = false;
    applyFace(lastSectionFaceRef.current);
    if (imgRef.current) imgRef.current.style.animationPlayState = "";
  };

  /**
   * Double-click: a wink and an OK sign. Fires after the second tap's
   * release, so it overrides the tap's relief sequence.
   */
  const celebrate = () => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const g = grabRef.current;
    if (g.grabbing || g.ceremony) return;
    seqTimersRef.current.forEach(clearTimeout);
    seqTimersRef.current.length = 0;
    g.active = true;
    g.ceremony = true;
    applyFace(FACE_WINK);
    seqTimersRef.current.push(setTimeout(() => handBack(g), 1100));
  };

  /**
   * Five quick clicks: the face spins through the whole sprite set like a
   * decelerating slot reel and lands on the grin.
   */
  const slotMachine = () => {
    const g = grabRef.current;
    seqTimersRef.current.forEach(clearTimeout);
    seqTimersRef.current.length = 0;
    g.active = true;
    g.ceremony = true;

    // Rapid image cycling is exactly what reduced-motion asks us not to do —
    // those users get the prize without the spin.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      applyFace(FACE_GRIN);
      seqTimersRef.current.push(setTimeout(() => handBack(g), 900));
      return;
    }

    // Two decelerating laps over every non-grin face, then the payout.
    const reel = [0, 2, 4, 3, 5, 6, 0, 2, 4, 3, 5, 6];
    let delay = 0;
    let step = 70;
    reel.forEach((face) => {
      delay += step;
      step *= 1.18;
      seqTimersRef.current.push(setTimeout(() => applyFace(face), delay));
    });
    seqTimersRef.current.push(
      setTimeout(() => applyFace(FACE_GRIN), delay + step),
      setTimeout(() => handBack(g), delay + step + 900),
    );
  };

  const endGrab = (e: React.PointerEvent<HTMLImageElement>) => {
    const g = grabRef.current;
    if (!g.grabbing) return;
    g.grabbing = false;
    g.phase = "spring";
    g.tX = 0;
    g.tY = 0;
    // Remember how far from home he was let go — a big drop lands hard.
    g.dropDist = Math.hypot(g.dragX, g.dragY);
    // A fast release flings him: the spring starts with the pointer's
    // velocity and gravity-of-home pulls him back. Clamped so a wild swipe
    // stays a toss, not an exit.
    g.vX = Math.max(-38, Math.min(38, g.pvX));
    g.vY = Math.max(-38, Math.min(38, g.pvY));
    document.body.style.cursor = "";
    document.body.style.userSelect = "";

    // Tap streak: quick, near-motionless releases within 600ms of each other.
    // Five in a row and the reel spins. A real drag breaks the streak.
    // The event's own timestamp, not Date.now(): it is the right clock for
    // input streaks, and it keeps this handler pure in the compiler's eyes.
    const at = e.timeStamp;
    if (g.holdMoved < 8) {
      g.tapCount = at - g.lastTapAt < 600 ? g.tapCount + 1 : 1;
      g.lastTapAt = at;
      if (g.tapCount >= 5) {
        g.tapCount = 0;
        slotMachine();
      }
    } else {
      g.tapCount = 0;
    }
  };


  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;
    // On touch devices the card is static: the glide translates it down the
    // page and the mini-collapse parks it in a gutter that a phone viewport
    // clips entirely — a rAF loop burning battery for an effect nobody can
    // see, with occasional edge-flashes during the collapse. Coarse pointers
    // keep the bob and the idle wink (visible in the hero) and skip the rest.
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    let lastScroll = 0;
    let miniOn = false;
    let cardY = 0;
    let lastY = -1;
    let sawRealScroll = false;
    let ioTarget = 0;
    let raf = 0;
    let scroller: Element | null = null;

    const getY = () => {
      let y = window.scrollY || 0;
      const se = document.scrollingElement;
      if (se && se.scrollTop > y) y = se.scrollTop;
      if (scroller && scroller.scrollTop > y) y = scroller.scrollTop;
      return y;
    };

    const onScroll = (event: Event) => {
      lastScroll = Date.now();
      loopCtlRef.current?.ensure();
      const target = event.target as Element | null;
      // Remember the real scroll container when the page is scrolled by a parent.
      if (target && "scrollTop" in target && target.scrollTop > 0) {
        scroller = target;
      }
    };
    if (finePointer) {
      window.addEventListener("scroll", onScroll, {
        passive: true,
        capture: true,
      });
    }

    const setMini = (on: boolean) => {
      const frame = frameRef.current;
      if (!frame) return;
      // The image may be absent (portrait assets missing → placeholder), so
      // collapsing must not depend on it.
      const img = imgRef.current;
      const titlebar = titlebarRef.current;
      const plate = plateRef.current;
      const card = cardRef.current;

      if (on) {
        frame.style.width = "128px";
        frame.style.height = "132px";
        frame.style.minHeight = "0";
        frame.style.padding = "6px 0 0 0";
        if (img) {
          img.style.height = "384px";
          img.style.maxWidth = "none";
          img.style.marginLeft = "-30px";
        }
        if (titlebar) titlebar.style.display = "none";
        if (plate) plate.style.display = "none";
        // Park the mini box in the right gutter, clear of the card text.
        if (card) card.style.marginRight = "calc(-128px - 3vw)";
      } else {
        frame.style.width = "";
        frame.style.height = "";
        frame.style.minHeight = "";
        frame.style.padding = "";
        if (img) {
          img.style.height = "";
          img.style.maxWidth = "";
          img.style.marginLeft = "";
        }
        if (titlebar) titlebar.style.display = "";
        if (plate) plate.style.display = "";
        if (card) card.style.marginRight = "";
      }

      if (!reduced && frame.parentElement) {
        frame.parentElement.animate(
          [
            { transform: "scale(0.55)", opacity: 0.4 },
            { transform: "scale(1)", opacity: 1 },
          ],
          { duration: 380, easing: "cubic-bezier(.16,1,.3,1)" },
        );
      }
    };

    // The most-visible [data-face] section drives both the face and the
    // card's waypoint, so it works whether the page or a parent scrolls.
    const visible = new Map<HTMLElement, number>();
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-face]"),
    );
    const base = sections.length ? sections[0].offsetTop : 0;
    let faceIo: IntersectionObserver | undefined;

    if (finePointer && "IntersectionObserver" in window) {
      faceIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) =>
            visible.set(
              entry.target as HTMLElement,
              entry.isIntersecting ? entry.intersectionRect.height : 0,
            ),
          );

          let best: HTMLElement | null = null;
          let bestHeight = 0;
          visible.forEach((height, el) => {
            if (height > bestHeight) {
              bestHeight = height;
              best = el;
            }
          });
          if (!best) return;

          const winner: HTMLElement = best;
          const next = Number.parseInt(
            winner.getAttribute("data-face") ?? "",
            10,
          );
          if (!Number.isNaN(next)) {
            lastSectionFaceRef.current = next;
            // While a grab (or its relief sequence) owns the face, the
            // observer only records what the section wants — applied when
            // the sequence hands the face back.
            if (!grabRef.current.active && next !== faceRef.current)
              applyFace(next);
          }
          ioTarget = Math.max(0, winner.offsetTop - base);

          // Deviation from the handoff, which collapses the card only over
          // #work. The card is transform-translated rather than in flow, so
          // at full size it floats over the Currently and stack sections and
          // covers their text. Collapsed everywhere but the hero keeps the
          // intended big-hero → small-companion behaviour without occluding
          // content.
          const mini = winner.id !== "hero";
          if (mini !== miniOn) {
            miniOn = mini;
            setMini(mini);
          }
        },
        { threshold: [0, 0.12, 0.25, 0.5, 0.75, 1] },
      );
      sections.forEach((el) => faceIo?.observe(el));
    }

    const main = document.getElementById("main");
    let lastTickAt = 0;
    const tick = () => {
      lastTickAt = performance.now();
      try {
        tickBody();
      } catch {
        // A transient error must not kill the loop — the re-registration
        // below is what keeps the card alive.
      }
      raf = requestAnimationFrame(tick);
    };
    const tickBody = () => {
      const y = getY();
      if (y !== lastY) {
        lastY = y;
        lastScroll = Date.now();
        if (y > 4) sawRealScroll = true;
      }

      const card = cardRef.current;
      if (card && main) {
        const max = Math.max(0, main.offsetHeight - card.offsetHeight - 280);
        const want = sawRealScroll ? y * 0.98 : ioTarget;
        const target = Math.min(Math.max(want, 0), max);
        const ease = reduced ? 1 : 0.085;
        cardY += (target - cardY) * ease;
        if (Math.abs(target - cardY) < 0.4) cardY = target;
        const glideTilt = reduced
          ? 0
          : Math.max(-2.5, Math.min(2.5, (target - cardY) * 0.014));

        // --- drag physics: same loop, same single writer of transform ------
        const g = grabRef.current;
        let dragTilt = 0;
        if (g.grabbing) {
          if (reduced) {
            // Direct manipulation stays allowed under reduced motion, but
            // 1:1 and level — no chase, no dangle.
            g.dragX = g.tX;
            g.dragY = g.tY;
          } else {
            g.vX = (g.tX - g.dragX) * 0.35;
            g.vY = (g.tY - g.dragY) * 0.35;
            g.dragX += g.vX;
            g.dragY += g.vY;
            dragTilt = Math.max(-6, Math.min(6, g.vX * 0.6));
          }
          // Held too long and he starts wondering about you.
          if (
            Date.now() - g.heldAt > LONG_HOLD_MS &&
            faceRef.current === FACE_SURPRISED
          ) {
            applyFace(FACE_WORRIED);
          }
        } else if (g.phase === "spring") {
          if (reduced) {
            g.dragX = 0;
            g.dragY = 0;
            g.vX = 0;
            g.vY = 0;
          } else {
            // Not a spring: a spring's return time is amplitude-independent
            // (k=0.035 crosses home in ~140ms from ANY distance — reads as a
            // teleport). Instead: release momentum decays while a steady
            // 5%/frame pull glides him home in ~1.5s, visibly slower from
            // farther away — which is what "slowly returns" means.
            g.vX *= 0.86;
            g.dragX += g.vX;
            g.dragX -= g.dragX * 0.05;
            g.vY *= 0.86;
            g.dragY += g.vY;
            g.dragY -= g.dragY * 0.05;
            dragTilt = Math.max(-6, Math.min(6, g.vX * 0.4));
          }
          const settled =
            Math.abs(g.dragX) < 0.5 &&
            Math.abs(g.dragY) < 0.5 &&
            Math.abs(g.vX) < 0.15 &&
            Math.abs(g.vY) < 0.15;
          if (settled) {
            g.dragX = 0;
            g.dragY = 0;
            g.phase = "idle";
            // A long drop earns a squash-and-recover plop on landing.
            // Decorative motion, so reduced-motion skips it entirely.
            if (!reduced && g.dropDist > 160 && frameRef.current) {
              frameRef.current.style.transformOrigin = "50% 100%";
              frameRef.current.animate(
                [
                  { transform: "scaleY(1) scaleX(1)" },
                  { transform: "scaleY(0.84) scaleX(1.07)", offset: 0.3 },
                  { transform: "scaleY(1.05) scaleX(0.98)", offset: 0.62 },
                  { transform: "scaleY(0.97) scaleX(1.01)", offset: 0.82 },
                  { transform: "scaleY(1) scaleX(1)" },
                ],
                { duration: 650, easing: "ease-out" },
              );
            }
            g.dropDist = 0;
            // Landed. Unless a ceremony (wink, slot machine) owns the face,
            // hold the shock a beat, flash the relieved grin, then hand the
            // face back to whatever section we're in.
            if (g.active && !g.ceremony) {
              seqTimersRef.current.push(
                setTimeout(() => applyFace(FACE_GRIN), 400),
                setTimeout(() => {
                  g.active = false;
                  applyFace(lastSectionFaceRef.current);
                  if (imgRef.current)
                    imgRef.current.style.animationPlayState = "";
                }, 1050),
              );
            }
          }
        }

        card.style.transform = `translate(${g.dragX.toFixed(1)}px, ${(cardY + g.dragY).toFixed(1)}px) rotate(${(glideTilt + dragTilt).toFixed(2)}deg)`;
      }
    };
    let watchdog: ReturnType<typeof setInterval> | undefined;
    if (finePointer) {
      raf = requestAnimationFrame(tick);

      // Handlers and the scroll listener can revive a stalled loop;
      // interaction is the one signal these frozen-at-hydration environments
      // cannot freeze.
      loopCtlRef.current = {
        ensure: () => {
          if (performance.now() - lastTickAt > 200) {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(tick);
          }
        },
      };

      // Watchdog. Measured on the deployed site: an rAF registered during
      // prod hydration in some embedded/Chromium contexts is silently
      // dropped — never fired, never cancelled — and a loop that only
      // re-registers from inside its own callback then stays dead forever
      // (grab, glide and spring all dead, no error anywhere). Re-seeding
      // when no frame has ticked recently turns that failure into a
      // sub-second hiccup. It also revives the loop after long tab-hidden
      // periods, where rAF is legitimately suspended.
      watchdog = setInterval(() => {
        if (performance.now() - lastTickAt > 400) {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(tick);
        }
      }, 500);
    }

    // A quick wink when the page has been still for a while.
    let idle: ReturnType<typeof setInterval> | undefined;
    let idleBack: ReturnType<typeof setTimeout> | undefined;
    if (!reduced) {
      idle = setInterval(() => {
        if (
          grabRef.current.active ||
          faceRef.current === FACE_SURPRISED ||
          Date.now() - lastScroll < 4000
        )
          return;
        const back = faceRef.current;
        applyFace(back === 2 ? FACE_GRIN : 2);
        idleBack = setTimeout(() => applyFace(back), 500);
      }, 6000);
    }

    const timers = seqTimersRef.current;
    return () => {
      if (watchdog) clearInterval(watchdog);
      window.removeEventListener("scroll", onScroll, { capture: true });
      faceIo?.disconnect();
      cancelAnimationFrame(raf);
      if (idle) clearInterval(idle);
      if (idleBack) clearTimeout(idleBack);
      timers.forEach(clearTimeout);
      timers.length = 0;
      // Never leave the page stuck with a fist cursor after unmount mid-drag.
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, []);

  return (
    <div
      ref={cardRef}
      id="hero-card"
      className="group relative z-30 justify-self-center will-change-transform md:justify-self-end"
    >
      <div
        className="-rotate-1 p-[2px] drop-shadow-[0_0_44px_rgba(201,241,88,0.16)] transition-transform duration-500 ease-out group-hover:rotate-0 group-hover:scale-[1.02] motion-reduce:transition-none"
        style={{
          clipPath:
            "polygon(14px 0, calc(100% - 14px) 0, 100% 14px, 100% calc(100% - 14px), calc(100% - 14px) 100%, 14px 100%, 0 calc(100% - 14px), 0 14px)",
          background:
            "linear-gradient(135deg, #C9F158 0%, rgba(63, 213, 190, 0.75) 55%, #364050 100%)",
        }}
      >
        <div
          ref={frameRef}
          className="relative min-h-[288px] overflow-hidden bg-ink-950 px-10 pt-14 pb-2 md:min-h-[336px]"
          style={{
            clipPath:
              "polygon(13px 0, calc(100% - 13px) 0, 100% 13px, 100% calc(100% - 13px), calc(100% - 13px) 100%, 13px 100%, 0 calc(100% - 13px), 0 13px)",
          }}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-70"
            style={{
              backgroundImage:
                "linear-gradient(45deg, rgba(232,234,238,0.018) 25%, transparent 25%, transparent 75%, rgba(232,234,238,0.018) 75%), linear-gradient(45deg, rgba(232,234,238,0.018) 25%, transparent 25%, transparent 75%, rgba(232,234,238,0.018) 75%)",
              backgroundSize: "16px 16px",
              backgroundPosition: "0 0, 8px 8px",
            }}
          />
          <div
            ref={titlebarRef}
            className="absolute inset-x-[13px] top-0 flex items-center justify-between border-b border-ink-700 bg-ink-900/80 px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-subtle uppercase"
          >
            <span className="flex items-center gap-2">
              <span aria-hidden className="size-1.5 bg-brand" />
              eitan.png
            </span>
            <span aria-hidden className="text-brand motion-safe:animate-pulse-dot">
              ▮
            </span>
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-8 bottom-1 h-4"
            style={{
              background:
                "radial-gradient(50% 100% at 50% 100%, rgba(0,0,0,0.55), transparent 70%)",
            }}
          />
          {missing ? (
            <div
              aria-hidden
              className="relative h-72 w-56 md:h-80 md:w-60"
              style={{
                background:
                  "repeating-linear-gradient(45deg, rgba(201,241,88,0.06) 0 8px, transparent 8px 16px)",
              }}
            />
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element -- the src is
               swapped imperatively on scroll and must stay pixelated. */
            <img
              ref={imgRef}
              id="hero-portrait"
              src={FACES[FACE_GRIN]}
              alt="Pixel-art portrait of Eitan Rafael"
              draggable={false}
              onDragStart={(e) => e.preventDefault()}
              onPointerDown={beginGrab}
              onPointerMove={moveGrab}
              onPointerUp={endGrab}
              onPointerCancel={endGrab}
              onDoubleClick={celebrate}
              onError={() => setMissing(true)}
              onLoad={() => {
                // Preload the remaining faces only once we know the assets
                // exist, so a missing set doesn't fire six 404s.
                FACES.forEach((src, i) => {
                  if (i === FACE_GRIN) return;
                  const im = new window.Image();
                  im.src = src;
                });
              }}
              className="relative h-72 w-auto cursor-grab [image-rendering:pixelated] motion-safe:animate-bob md:h-80"
            />
          )}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 1px, transparent 1px, transparent 3px)",
            }}
          />
        </div>
      </div>
      <span
        ref={plateRef}
        className="absolute -bottom-3 left-1/2 -translate-x-1/2 border border-brand/50 bg-ink-950 px-4 py-1 font-mono text-[10px] tracking-[0.25em] whitespace-nowrap text-brand uppercase"
      >
        Class · Automation Engineer
      </span>
    </div>
  );
}
