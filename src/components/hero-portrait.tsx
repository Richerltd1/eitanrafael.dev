"use client";

import { useEffect, useRef, useState } from "react";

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

/**
 * The pixel-art portrait card from the design handoff.
 *
 * Three behaviours, all opt-out under prefers-reduced-motion:
 *  - the face swaps to match whichever `[data-face]` section is most visible
 *  - the card glides down the page on a rAF loop, with a small momentum tilt
 *  - over the work section it collapses to a face-only box parked in the gutter
 */
export function HeroPortrait() {
  const cardRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const titlebarRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLSpanElement>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;

    let face = 1;
    let lastScroll = 0;
    let miniOn = false;
    let cardY = 0;
    let lastY = -1;
    let sawRealScroll = false;
    let ioTarget = 0;
    let raf = 0;
    let scroller: Element | null = null;

    const setFace = (i: number) => {
      face = i;
      if (imgRef.current) imgRef.current.src = FACES[i];
    };

    const getY = () => {
      let y = window.scrollY || 0;
      const se = document.scrollingElement;
      if (se && se.scrollTop > y) y = se.scrollTop;
      if (scroller && scroller.scrollTop > y) y = scroller.scrollTop;
      return y;
    };

    const onScroll = (event: Event) => {
      lastScroll = Date.now();
      const target = event.target as Element | null;
      // Remember the real scroll container when the page is scrolled by a parent.
      if (target && "scrollTop" in target && target.scrollTop > 0) {
        scroller = target;
      }
    };
    window.addEventListener("scroll", onScroll, {
      passive: true,
      capture: true,
    });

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

    if ("IntersectionObserver" in window) {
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
          if (!Number.isNaN(next) && next !== face) setFace(next);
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
    const tick = () => {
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
        const tilt = reduced
          ? 0
          : Math.max(-2.5, Math.min(2.5, (target - cardY) * 0.014));
        card.style.transform = `translateY(${cardY.toFixed(1)}px) rotate(${tilt.toFixed(2)}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // A quick wink when the page has been still for a while.
    let idle: ReturnType<typeof setInterval> | undefined;
    let idleBack: ReturnType<typeof setTimeout> | undefined;
    if (!reduced) {
      idle = setInterval(() => {
        if (face === 6 || Date.now() - lastScroll < 4000) return;
        const back = face;
        setFace(back === 2 ? 1 : 2);
        idleBack = setTimeout(() => setFace(back), 500);
      }, 6000);
    }

    return () => {
      window.removeEventListener("scroll", onScroll, { capture: true });
      faceIo?.disconnect();
      cancelAnimationFrame(raf);
      if (idle) clearInterval(idle);
      if (idleBack) clearTimeout(idleBack);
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
          className="relative min-h-[288px] overflow-hidden bg-ink-950 px-10 pt-14 pb-2 md:min-h-[384px]"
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
            className="absolute inset-x-[13px] top-0 flex items-center justify-between border-b border-ink-700 bg-ink-900/80 px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-muted uppercase"
          >
            <span className="flex items-center gap-2">
              <span aria-hidden className="size-1.5 bg-accent" />
              eitan.png
            </span>
            <span aria-hidden className="text-accent motion-safe:animate-pulse-dot">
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
              className="relative h-72 w-56 md:h-96 md:w-72"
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
              src={FACES[1]}
              alt="Pixel-art portrait of Eitan Rafael"
              onError={() => setMissing(true)}
              onLoad={() => {
                // Preload the remaining faces only once we know the assets
                // exist, so a missing set doesn't fire six 404s.
                FACES.forEach((src, i) => {
                  if (i === 1) return;
                  const im = new window.Image();
                  im.src = src;
                });
              }}
              className="relative h-72 w-auto [image-rendering:pixelated] motion-safe:animate-bob md:h-96"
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
        className="absolute -bottom-3 left-1/2 -translate-x-1/2 border border-accent/50 bg-ink-950 px-4 py-1 font-mono text-[10px] tracking-[0.25em] whitespace-nowrap text-accent uppercase"
      >
        Class · Automation Engineer
      </span>
    </div>
  );
}
