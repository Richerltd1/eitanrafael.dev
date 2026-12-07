"use client";

/* eslint-disable @next/next/no-img-element -- the face src swaps on every
   reaction; next/image would refetch and flash. Same reason as hero-portrait. */

import { useEffect, useRef, useState, type CSSProperties } from "react";

/** Every portrait webp is this many source pixels. Overlays are placed in
 *  source pixels and converted to percentages, so they scale with the figure. */
const W = 617;
const H = 1266;

const NEUTRAL = 0;
const GRIN = 1;
const SURPRISED = 6;
const faceSrc = (i: number) => `/character/face-${i}.webp`;

type Rect = { x: number; y: number; w: number; h: number };

const place = (r: Rect): CSSProperties => ({
  position: "absolute",
  left: `${(r.x / W) * 100}%`,
  top: `${(r.y / H) * 100}%`,
  width: `${(r.w / W) * 100}%`,
  height: `${(r.h / H) * 100}%`,
});

/** Closed lids: face 2's winking eye, colour-matched to face 0 (and mirrored
 *  for the other side). Built by scripts/character/eye_overlays.py. */
const LIDS = [
  { src: "/character/blink-l.png", x: 232, y: 146, w: 56, h: 34 },
  { src: "/character/blink-r.png", x: 328, y: 146, w: 56, h: 34 },
];

/** Face 0's open eyes with the pupils painted out; the pupil is drawn on top
 *  and moved in whole art-pixel steps (4 source px). */
const EYES = [
  { src: "/character/eyes-l.png", x: 244, y: 158, w: 39, h: 19, px: 253, pw: 16 },
  { src: "/character/eyes-r.png", x: 336, y: 158, w: 38, h: 19, px: 346, pw: 15 },
];
const PUPIL_TOP = 159;
const PUPIL_H = 17;
const FACE_CENTER = { x: 308, y: 165 };

export function Character({
  className = "",
  crop,
  pixelated = false,
  breathe = 1.012,
}: {
  className?: string;
  /** Show only part of the figure, in source pixels. */
  crop?: Rect;
  pixelated?: boolean;
  /** Peak vertical stretch while breathing; smaller for close crops. */
  breathe?: number;
}) {
  const [face, setFace] = useState(NEUTRAL);
  const [live, setLive] = useState(false);
  const [fine, setFine] = useState(false);
  const [blink, setBlink] = useState(false);
  const [held, setHeld] = useState(false);
  const [look, setLook] = useState({ dx: 0, dy: 0 });
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hasFine = window.matchMedia("(pointer: fine)").matches;
    // Deferred one frame: the server render is the still figure, and the
    // live layers switch on only once the page is running.
    const start = requestAnimationFrame(() => {
      setLive(true);
      setFine(hasFine);
    });
    for (const src of [
      faceSrc(GRIN),
      faceSrc(SURPRISED),
      ...LIDS.map((l) => l.src),
      ...EYES.map((e) => e.src),
    ]) {
      const im = new Image();
      im.src = src;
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

    // Eyes follow the cursor on mouse and trackpad only.
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const a = anchor.current?.getBoundingClientRect();
        if (!a) return;
        const sx = Math.max(-1, Math.min(1, (e.clientX - a.left) / 260));
        const dx = Math.round(sx * 2) * 4;
        const dy = e.clientY - a.top < -140 ? -3 : 0;
        setLook((l) => (l.dx === dx && l.dy === dy ? l : { dx, dy }));
      });
    };
    if (hasFine) window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(start);
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  const neutral = face === NEUTRAL;
  const showLids = live && blink && neutral;
  const showEyes =
    live && fine && neutral && !blink && (look.dx !== 0 || look.dy !== 0);

  const figureStyle: CSSProperties = crop
    ? {
        position: "absolute",
        left: `${(-crop.x / crop.w) * 100}%`,
        top: `${(-crop.y / crop.h) * 100}%`,
        width: `${(W / crop.w) * 100}%`,
        aspectRatio: `${W} / ${H}`,
      }
    : { position: "absolute", inset: 0 };

  return (
    <div
      role="img"
      aria-label="Pixel-art drawing of Eitan"
      data-held={held || undefined}
      className={`mk-character touch-none select-none ${className}`}
      style={{
        aspectRatio: crop ? `${crop.w} / ${crop.h}` : `${W} / ${H}`,
        overflow: crop ? "hidden" : undefined,
        ...({ "--breathe": breathe } as CSSProperties),
      }}
      onPointerEnter={(e) => {
        if (live && e.pointerType === "mouse") setFace(GRIN);
      }}
      onPointerLeave={() => {
        if (!held) setFace(NEUTRAL);
      }}
      onPointerDown={(e) => {
        if (!live || e.pointerType !== "mouse") return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setHeld(true);
        setFace(SURPRISED);
      }}
      onPointerUp={() => {
        if (!held) return;
        setHeld(false);
        setFace(GRIN);
      }}
    >
      <div style={figureStyle}>
        <div className="mk-breathe absolute inset-0">
          <img
            src={faceSrc(face)}
            alt=""
            draggable={false}
            className="absolute inset-0 size-full"
            style={{ imageRendering: pixelated ? "pixelated" : undefined }}
          />
          {showLids &&
            LIDS.map((l) => (
              <img
                key={l.src}
                src={l.src}
                alt=""
                draggable={false}
                style={{
                  ...place(l),
                  imageRendering: pixelated ? "pixelated" : undefined,
                }}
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
                  style={{ imageRendering: pixelated ? "pixelated" : undefined }}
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
            ref={anchor}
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
  );
}
