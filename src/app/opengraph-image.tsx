import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

/**
 * The share card: what WhatsApp, LinkedIn and Telegram show when the link is
 * pasted. It is the home page's first screen in miniature: the name split by
 * the Character on the cobalt sheet, and the cream stub with the role.
 *
 * Satori cannot read the woff2 files next/font ships, or webp, so the fonts
 * and the Character are TTF/PNG copies made by scripts/og/build_assets.py.
 */

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt =
  "Eitan Rafael, Forward Deployed & GTM engineer. Production systems you can run at eitanrafael.vercel.app";

const ASSETS = path.join(process.cwd(), "src/assets/og");

const COBALT = "#1f40d0";
const PAPER = "#f1eadb";
const INK = "#15130f";
const INK_SOFT = "#4a463d";

// The home page's ROLE line, word for word.
const ROLE = "Forward Deployed & GTM engineer";

const STUB = 156;
const NAME_SIZE = 232;

export default async function OpengraphImage() {
  const [gothic, geist, geistMono, character] = await Promise.all([
    readFile(path.join(ASSETS, "league-gothic.ttf")),
    readFile(path.join(ASSETS, "geist-500.ttf")),
    readFile(path.join(ASSETS, "geist-mono-500.ttf")),
    readFile(path.join(ASSETS, "character.png")),
  ]);
  const characterSrc = `data:image/png;base64,${character.toString("base64")}`;

  const name = {
    fontFamily: "League Gothic",
    fontSize: NAME_SIZE,
    lineHeight: 0.8,
    color: PAPER,
    display: "flex",
  } as const;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: PAPER,
          fontFamily: "Geist",
        }}
      >
        {/* The cobalt sheet: the name, split by the Character. */}
        <div
          style={{
            height: size.height - STUB,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            gap: 26,
            background: COBALT,
          }}
        >
          <div style={{ ...name, marginBottom: 74 }}>EITAN</div>
          <img src={characterSrc} width={216} height={444} alt="" />
          <div style={{ ...name, marginBottom: 74 }}>RAFAEL</div>
        </div>

        {/* The cream stub: who, and where to find him. */}
        <div
          style={{
            height: STUB,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 48px",
            borderTop: `4px solid ${INK}`,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div
              style={{
                fontSize: 44,
                color: INK,
                display: "flex",
              }}
            >
              {ROLE}
            </div>
            <div
              style={{
                fontFamily: "Geist Mono",
                fontSize: 22,
                color: INK_SOFT,
                display: "flex",
              }}
            >
              293 meetings and 86 deals from one WhatsApp sales agent
            </div>
          </div>
          <div
            style={{
              display: "flex",
              background: COBALT,
              color: PAPER,
              fontFamily: "Geist Mono",
              fontSize: 24,
              padding: "16px 22px",
            }}
          >
            eitanrafael.vercel.app
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "League Gothic", data: gothic, weight: 400, style: "normal" },
        { name: "Geist", data: geist, weight: 500, style: "normal" },
        { name: "Geist Mono", data: geistMono, weight: 500, style: "normal" },
      ],
    },
  );
}
