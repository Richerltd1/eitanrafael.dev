import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

/**
 * The share card — what WhatsApp/LinkedIn/Telegram render when the link is
 * pasted. Generated at build time from the same tokens the site uses; the
 * fonts are TTF copies of the brand faces because satori cannot read the
 * woff2 files next/font ships.
 */

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt =
  "Eitan Rafael — Forward Deployed & GTM Engineer. Production systems you can run at eitanrafael.vercel.app";

const ASSETS = path.join(process.cwd(), "src/assets/og");

export default async function OpengraphImage() {
  const [archivo700, archivo500, plexMono, portrait] = await Promise.all([
    readFile(path.join(ASSETS, "archivo-700.ttf")),
    readFile(path.join(ASSETS, "archivo-500.ttf")),
    readFile(path.join(ASSETS, "plexmono-400.ttf")),
    readFile(path.join(ASSETS, "portrait.png")),
  ]);
  const portraitSrc = `data:image/png;base64,${portrait.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "linear-gradient(180deg, #0F131B 0%, #090C10 70%)",
          padding: "56px 64px",
          fontFamily: "Archivo",
        }}
      >
        {/* Left: name, title, positioning, domain */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flexGrow: 1,
            paddingRight: 48,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                fontSize: 96,
                fontWeight: 700,
                color: "#E8EAEE",
                letterSpacing: 2,
                lineHeight: 1,
                display: "flex",
              }}
            >
              EITAN
            </div>
            <div
              style={{
                fontSize: 96,
                fontWeight: 700,
                color: "#C9F158",
                letterSpacing: 2,
                lineHeight: 1.05,
                display: "flex",
              }}
            >
              RAFAEL
            </div>
            <div
              style={{
                marginTop: 28,
                fontSize: 34,
                fontWeight: 500,
                color: "#A4A9B2",
                display: "flex",
              }}
            >
              Forward Deployed & GTM Engineer
            </div>
            <div
              style={{
                marginTop: 18,
                fontSize: 26,
                fontWeight: 500,
                color: "#737A86",
                lineHeight: 1.35,
                display: "flex",
                maxWidth: 640,
              }}
            >
              Three production systems you can run — not read about.
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: 999,
                background: "#3FD5BE",
                display: "flex",
              }}
            />
            <div
              style={{
                fontFamily: "IBM Plex Mono",
                fontSize: 30,
                color: "#C9F158",
                display: "flex",
              }}
            >
              eitanrafael.vercel.app
            </div>
          </div>
        </div>

        {/* Right: the pixel portrait in its card frame */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            border: "3px solid rgba(201, 241, 88, 0.55)",
            borderRadius: 18,
            background: "#10141A",
            padding: "0 28px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "14px 4px",
              borderBottom: "1px solid #232A34",
            }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                background: "#C9F158",
                display: "flex",
              }}
            />
            <div
              style={{
                fontFamily: "IBM Plex Mono",
                fontSize: 18,
                letterSpacing: 4,
                color: "#A4A9B2",
                display: "flex",
              }}
            >
              EITAN.PNG
            </div>
          </div>
          <img
            src={portraitSrc}
            width={228}
            height={468}
            style={{ marginTop: 12 }}
            alt=""
          />
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Archivo", data: archivo700, weight: 700, style: "normal" },
        { name: "Archivo", data: archivo500, weight: 500, style: "normal" },
        {
          name: "IBM Plex Mono",
          data: plexMono,
          weight: 400,
          style: "normal",
        },
      ],
    },
  );
}
