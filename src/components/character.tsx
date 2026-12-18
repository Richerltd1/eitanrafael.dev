"use client";

/* eslint-disable @next/next/no-img-element -- the face swaps on every
   reaction; next/image would refetch and flash between faces. */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { track } from "@vercel/analytics";

/** Every face webp is this many source pixels. Overlays are placed in source
 *  pixels and converted to percentages, so they scale with the figure. */
const W = 617;
const H = 1266;

const FACE_COUNT = 7;
const NEUTRAL = 0;
const GRIN = 1;
const WORRIED = 3;
const WINK_OK = 4;
const SURPRISED = 6;
const faceSrc = (i: number) => `/character/face-${i}.webp`;

/** Holding him longer than this earns the worried face. */
const LONG_HOLD_MS = 3000;
/** Two decelerating laps over every face but the grin, then the payout. */
const REEL = [0, 2, 4, 3, 5, 6, 0, 2, 4, 3, 5, 6];

type Rect = { x: number; y: number; w: number; h: number };

const place = (r: Rect): CSSProperties => ({
  position: "absolute",
  left: `${(r.x / W) * 100}%`,
  top: `${(r.y / H) * 100}%`,
  width: `${(r.w / W) * 100}%`,
  height: `${(r.h / H) * 100}%`,
});

/** Closed lids: face 2's winking eye, colour-matched to face 0 and mirrored
 *  for the other side. Built by scripts/character/eye_overlays.py. */
const LIDS = [
  { src: "/character/blink-l.png", x: 232, y: 146, w: 56, h: 34 },
  { src: "/character/blink-r.png", x: 328, y: 146, w: 56, h: 34 },
];

/** Face 0's open eyes with the pupils painted out; the pupil is drawn on top
 *  and moves in whole art-pixel steps (4 source px), so it stays pixel art. */
const EYES = [
  { src: "/character/eyes-l.png", x: 244, y: 158, w: 39, h: 19, px: 253, pw: 16 },
  { src: "/character/eyes-r.png", x: 336, y: 158, w: 38, h: 19, px: 346, pw: 15 },
];
const PUPIL_TOP = 159;
const PUPIL_H = 17;
const FACE_CENTER = { x: 308, y: 165 };

type Phase = "idle" | "held" | "spring";

/** Everything the grab mutates. It lives in a ref, read by the rAF loop and
 *  the pointer handlers alike, so the two can never disagree. */
type Grab = {
  phase: Phase;
  x: number;
  y: number;
  vx: number;
  vy: number;
  tilt: number;
  /** Where the pointer wants him while held. */
  tx: number;
  ty: number;
  /** Pointer position minus his offset at grab time. */
  ox: number;
  oy: number;
  /** Smoothed pointer velocity, px per frame; seeds the fling. */
  pvx: number;
  pvy: number;
  lastX: number;
  lastY: number;
  lastT: number;
  /** Drag bounds: he can reach every edge but always leaves a sliver. */
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  downX: number;
  downY: number;
  moved: number;
  shakeSign: number;
  shakeCount: number;
  shakeAt: number;
  taps: number;
  lastTapAt: number;
  /** How far from home he was let go; a long drop lands with a squash. */
  drop: number;
};

const freshGrab = (): Grab => ({
  phase: "idle",
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  tilt: 0,
  tx: 0,
  ty: 0,
  ox: 0,
  oy: 0,
  pvx: 0,
  pvy: 0,
  lastX: 0,
  lastY: 0,
  lastT: 0,
  minX: 0,
  maxX: 0,
  minY: 0,
  maxY: 0,
  downX: 0,
  downY: 0,
  moved: 0,
  shakeSign: 0,
  shakeCount: 0,
  shakeAt: 0,
  taps: 0,
  lastTapAt: 0,
  drop: 0,
});

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

/**
 * The pixel-art Character: Eitan, standing on the page like a figure on a
 * poster. No frame, no card. The caller positions him (pass `absolute ...`).
 *
 * Alive, in layers that each switch off on their own:
 *  - breathes and blinks (unless the visitor prefers reduced motion)
 *  - with a mouse: his eyes follow the cursor, and he grins on hover
 *  - hidden extra, mouse only: grab and fling him. He goes wide-eyed while
 *    held, worried if shaken or held too long, springs home with a tilt, and
 *    lands with a squash after a long drop. A double-click gets a wink and
 *    an OK sign; five quick clicks spin his face like a slot reel that pays
 *    out on the grin.
 *  - on touch he only breathes and blinks, and never swallows a scroll.
 */
export function Character({
  id,
  className = "",
  priority = false,
  breathe = 1.012,
}: {
  id?: string;
  className?: string;
  /** The first-screen figure: fetch the face before anything else. */
  priority?: boolean;
  /** Peak vertical stretch while breathing. */
  breathe?: number;
}) {
  const [face, setFace] = useState(NEUTRAL);
  /** Motion allowed: blink, breathe, eye-follow, grab. */
  const [motion, setMotion] = useState(false);
  /** A mouse or pen is present: hover and grab. */
  const [fine, setFine] = useState(false);
  const [blink, setBlink] = useState(false);
  const [look, setLook] = useState({ dx: 0, dy: 0 });
  const [phase, setPhase] = useState<Phase>("idle");
  const [land, setLand] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const moverRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const grab = useRef<Grab>(freshGrab());
  const raf = useRef(0);
  const hovered = useRef(false);
  /** True while a wink or the slot reel owns the face. */
  const ceremony = useRef(false);
  const faceTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const holdTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const allFacesLoaded = useRef(false);
  /** One analytics event per page view: someone played with him. The event
   *  keeps its old name so the analytics history stays continuous. */
  const tracked = useRef(false);

  const clearFaceTimers = () => {
    faceTimers.current.forEach(clearTimeout);
    faceTimers.current = [];
  };
  const later = (ms: number, fn: () => void) => {
    faceTimers.current.push(setTimeout(fn, ms));
  };
  /** The face he wears when nothing special is happening. */
  const restingFace = () => (hovered.current ? GRIN : NEUTRAL);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const hasMouse = window.matchMedia("(hover: hover) and (pointer: fine)")
      .matches;
    // Deferred one frame: the server render is the still figure, and the
    // live layers switch on only once the page is running.
    const start = requestAnimationFrame(() => {
      setMotion(!reduced);
      setFine(hasMouse);
    });

    const preload = [faceSrc(GRIN)];
    if (!reduced) {
      preload.push(
        faceSrc(SURPRISED),
        ...LIDS.map((l) => l.src),
        ...EYES.map((e) => e.src),
      );
    }
    for (const src of preload) new Image().src = src;

    const timers = faceTimers.current;
    const cleanupCursor = () => {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    if (reduced) {
      return () => {
        cancelAnimationFrame(start);
        timers.forEach(clearTimeout);
      };
    }

    // Blink every 2–6 s, sometimes twice.
    let t: ReturnType<typeof setTimeout>;
    const shut = (ms: number, then: () => void) => {
      setBlink(true);
      t = setTimeout(() => {
        setBlink(false);
        then();
      }, ms);
    };
    const schedule = () => {
      t = setTimeout(() => {
        if (Math.random() < 0.18) {
          shut(110, () => {
            t = setTimeout(() => shut(110, schedule), 130);
          });
        } else shut(120, schedule);
      }, 2200 + Math.random() * 3800);
    };
    schedule();

    // Eyes follow the cursor, with a mouse only. A whole art pixel at a
    // time: two steps either side, one step up when the cursor is well above.
    let lookFrame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(lookFrame);
      lookFrame = requestAnimationFrame(() => {
        const a = anchorRef.current?.getBoundingClientRect();
        if (!a) return;
        const sx = clamp((e.clientX - a.left) / 260, -1, 1);
        const dx = Math.round(sx * 2) * 4;
        const dy = e.clientY - a.top < -140 ? -3 : 0;
        setLook((l) => (l.dx === dx && l.dy === dy ? l : { dx, dy }));
      });
    };
    if (hasMouse) {
      window.addEventListener("pointermove", onMove, { passive: true });
    }

    const loop = raf;
    const hold = holdTimer;
    return () => {
      clearTimeout(t);
      clearTimeout(hold.current);
      timers.forEach(clearTimeout);
      cancelAnimationFrame(start);
      cancelAnimationFrame(lookFrame);
      cancelAnimationFrame(loop.current);
      window.removeEventListener("pointermove", onMove);
      cleanupCursor();
    };
  }, []);

  // --- grab physics ---------------------------------------------------------

  const paint = () => {
    const g = grab.current;
    const el = moverRef.current;
    if (!el) return;
    el.style.transform =
      g.phase === "idle"
        ? ""
        : `translate3d(${g.x}px, ${g.y}px, 0) rotate(${g.tilt}deg)`;
  };

  const settle = () => {
    const g = grab.current;
    g.phase = "idle";
    g.x = g.y = g.vx = g.vy = g.tilt = 0;
    paint();
    setPhase("idle");
    if (g.drop > 180) setLand(true);
  };

  const step = () => {
    const g = grab.current;
    if (g.phase === "held") {
      // He trails the pointer a little, which is what makes him dangle.
      const nx = g.x + (g.tx - g.x) * 0.35;
      const ny = g.y + (g.ty - g.y) * 0.35;
      g.vx = nx - g.x;
      g.vy = ny - g.y;
      g.x = nx;
      g.y = ny;
    } else if (g.phase === "spring") {
      // A damped spring home, seeded with the fling velocity.
      g.vx = (g.vx - g.x * 0.085) * 0.82;
      g.vy = (g.vy - g.y * 0.085) * 0.82;
      g.x += g.vx;
      g.y += g.vy;
      if (
        Math.abs(g.x) < 0.5 &&
        Math.abs(g.y) < 0.5 &&
        Math.hypot(g.vx, g.vy) < 0.4
      ) {
        settle();
        return;
      }
    } else return;
    // Leans into the motion; hangs at a slight angle while held.
    const lean = clamp(g.vx * 0.9, -14, 14) + (g.phase === "held" ? -3 : 0);
    g.tilt += (lean - g.tilt) * 0.25;
    paint();
    raf.current = requestAnimationFrame(step);
  };

  const run = () => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(step);
  };

  // --- face ceremonies ------------------------------------------------------

  const wink = () => {
    const g = grab.current;
    if (g.phase === "held" || ceremony.current) return;
    clearFaceTimers();
    ceremony.current = true;
    setFace(WINK_OK);
    later(1100, () => {
      ceremony.current = false;
      setFace(restingFace());
    });
  };

  const slotReel = () => {
    clearFaceTimers();
    ceremony.current = true;
    let delay = 0;
    let gap = 70;
    for (const f of REEL) {
      delay += gap;
      gap *= 1.18;
      later(delay, () => setFace(f));
    }
    later(delay + gap, () => setFace(GRIN));
    later(delay + gap + 900, () => {
      ceremony.current = false;
      setFace(restingFace());
    });
  };

  const loadAllFaces = () => {
    if (allFacesLoaded.current) return;
    allFacesLoaded.current = true;
    for (let i = 0; i < FACE_COUNT; i++) new Image().src = faceSrc(i);
  };

  // --- pointer handlers -----------------------------------------------------

  const isMouse = (e: React.PointerEvent) =>
    e.pointerType === "mouse" || e.pointerType === "pen";

  const onPointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isMouse(e)) return;
    hovered.current = true;
    loadAllFaces();
    if (grab.current.phase === "idle" && !ceremony.current) setFace(GRIN);
  };

  const onPointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isMouse(e)) return;
    hovered.current = false;
    if (grab.current.phase === "idle" && !ceremony.current) {
      clearFaceTimers();
      setFace(NEUTRAL);
    }
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!motion || !isMouse(e) || e.button !== 0) return;
    const root = rootRef.current;
    if (!root) return;
    e.preventDefault();
    if (!tracked.current) {
      tracked.current = true;
      track("Portrait Grab");
    }
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic events carry no live pointer; capture is a nicety.
    }

    const g = grab.current;
    clearFaceTimers();
    ceremony.current = false;
    g.phase = "held";
    g.tx = g.x;
    g.ty = g.y;
    g.ox = e.clientX - g.x;
    g.oy = e.clientY - g.y;
    g.pvx = g.pvy = 0;
    g.lastX = g.downX = e.clientX;
    g.lastY = g.downY = e.clientY;
    g.lastT = e.timeStamp;
    g.moved = 0;
    g.shakeSign = g.shakeCount = 0;
    g.drop = 0;

    // Bounds from his resting box, so he can reach every viewport edge
    // wherever he stands, but a 60px sliver always stays on screen.
    const r = root.getBoundingClientRect();
    const restLeft = r.left - g.x;
    const restTop = r.top - g.y;
    const keep = 60;
    g.minX = -(restLeft + r.width) + keep;
    g.maxX = window.innerWidth - restLeft - keep;
    g.minY = -(restTop + r.height) + keep;
    g.maxY = window.innerHeight - restTop - keep;

    // He hangs from where he was grabbed.
    const mover = moverRef.current;
    if (mover) {
      mover.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
    }

    setPhase("held");
    setFace(SURPRISED);
    clearTimeout(holdTimer.current);
    holdTimer.current = setTimeout(() => {
      if (grab.current.phase === "held") setFace(WORRIED);
    }, LONG_HOLD_MS);
    document.body.style.cursor = "grabbing";
    document.body.style.userSelect = "none";
    run();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = grab.current;
    if (g.phase !== "held") return;
    g.tx = clamp(e.clientX - g.ox, g.minX, g.maxX);
    g.ty = clamp(e.clientY - g.oy, g.minY, g.maxY);
    g.moved = Math.max(
      g.moved,
      Math.hypot(e.clientX - g.downX, e.clientY - g.downY),
    );

    // Four quick direction reversals and he has had enough.
    const dx = e.clientX - g.lastX;
    if (Math.abs(dx) > 4) {
      if (e.timeStamp - g.shakeAt > 600) g.shakeCount = 0;
      const sign = Math.sign(dx);
      if (g.shakeSign !== 0 && sign !== g.shakeSign) {
        g.shakeCount += 1;
        g.shakeAt = e.timeStamp;
      }
      g.shakeSign = sign;
      if (g.shakeCount >= 4) setFace(WORRIED);
    }

    const dt = Math.max(1, e.timeStamp - g.lastT);
    g.pvx = g.pvx * 0.8 + ((e.clientX - g.lastX) / dt) * 16.7 * 0.2;
    g.pvy = g.pvy * 0.8 + ((e.clientY - g.lastY) / dt) * 16.7 * 0.2;
    g.lastX = e.clientX;
    g.lastY = e.clientY;
    g.lastT = e.timeStamp;
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = grab.current;
    if (g.phase !== "held") return;
    clearTimeout(holdTimer.current);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";

    g.phase = "spring";
    g.drop = Math.hypot(g.x, g.y);
    // A fast release flings him; clamped so a wild swipe stays a toss.
    g.vx = clamp(g.pvx, -38, 38);
    g.vy = clamp(g.pvy, -38, 38);
    setPhase("spring");
    run();

    // Relief, then back to whatever he wears at rest.
    setFace(GRIN);
    later(1200, () => {
      if (!ceremony.current) setFace(restingFace());
    });

    // Five quick, near-motionless clicks spin the reel. A drag breaks it.
    if (g.moved < 8) {
      g.taps = e.timeStamp - g.lastTapAt < 600 ? g.taps + 1 : 1;
      g.lastTapAt = e.timeStamp;
      if (g.taps >= 5) {
        g.taps = 0;
        slotReel();
      }
    } else g.taps = 0;
  };

  // --- render ---------------------------------------------------------------

  const neutral = face === NEUTRAL;
  const showLids = motion && blink && neutral;
  const showEyes =
    motion &&
    fine &&
    neutral &&
    !blink &&
    phase === "idle" &&
    (look.dx !== 0 || look.dy !== 0);
  const grabbable = motion && fine;

  return (
    <div
      id={id}
      ref={rootRef}
      role="img"
      aria-label="Pixel-art drawing of Eitan"
      data-face={face}
      data-state={phase}
      className={`select-none ${grabbable ? (phase === "held" ? "cursor-grabbing" : "cursor-grab") : ""} ${className}`}
      style={{
        aspectRatio: `${W} / ${H}`,
        // Above everything while he is out of place.
        zIndex: phase === "idle" ? undefined : 60,
      }}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDoubleClick={wink}
      onDragStart={(e) => e.preventDefault()}
    >
      <div ref={moverRef} className="absolute inset-0 will-change-transform">
        <div
          className="k-lander absolute inset-0"
          data-land={land || undefined}
          onAnimationEnd={() => setLand(false)}
        >
          <div
            className="k-breathe absolute inset-0"
            style={{ "--breathe": breathe } as CSSProperties}
          >
            <img
              src={faceSrc(face)}
              alt=""
              width={W}
              height={H}
              draggable={false}
              fetchPriority={priority ? "high" : undefined}
              className="absolute inset-0 size-full"
            />
            {showLids &&
              LIDS.map((l) => (
                <img
                  key={l.src}
                  src={l.src}
                  alt=""
                  draggable={false}
                  style={place(l)}
                />
              ))}
            {showEyes &&
              EYES.map((e) => (
                <span key={e.src} style={{ ...place(e), overflow: "hidden" }}>
                  <img
                    src={e.src}
                    alt=""
                    draggable={false}
                    className="absolute inset-0 size-full"
                  />
                  <span
                    className="absolute bg-[#050102]"
                    style={{
                      left: `${((e.px - e.x + look.dx) / e.w) * 100}%`,
                      top: `${((PUPIL_TOP - e.y + look.dy) / e.h) * 100}%`,
                      width: `${(e.pw / e.w) * 100}%`,
                      height: `${(PUPIL_H / e.h) * 100}%`,
                    }}
                  />
                </span>
              ))}
            <span
              ref={anchorRef}
              aria-hidden
              className="absolute size-0"
              style={{
                left: `${(FACE_CENTER.x / W) * 100}%`,
                top: `${(FACE_CENTER.y / H) * 100}%`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
