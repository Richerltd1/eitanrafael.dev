import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Archivo, IBM_Plex_Mono, Heebo } from "next/font/google";
import "./globals.css";

// Archivo, Plex Mono and Heebo now serve only the demo clones (the home page
// and case studies use the poster faces from (poster)/layout.tsx), so they
// are not preloaded: the pages that matter most don't pay for fonts they
// never render.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  preload: false,
});

// The demo clones are Hebrew and right-to-left, so the Hebrew face has to be
// available application-wide, not only inside those routes.
const heebo = Heebo({
  variable: "--font-heebo",
  subsets: ["hebrew", "latin"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  // Resolves the og image (and any relative metadata URL) to absolute —
  // crawlers reject relative og:image URLs.
  metadataBase: new URL("https://eitanrafael.vercel.app"),
  title: "Eitan Rafael — Forward Deployed & GTM Engineer",
  description:
    "I build production systems where CRMs, messaging APIs and AI agents meet. Three of them are running on this site.",
  openGraph: {
    title: "Eitan Rafael — Forward Deployed & GTM Engineer",
    description:
      "Three production systems you can run — not read about. CRMs, messaging APIs and AI agents.",
    url: "https://eitanrafael.vercel.app",
    siteName: "Eitan Rafael",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Eitan Rafael — Forward Deployed & GTM Engineer",
    description:
      "Three production systems you can run — not read about. CRMs, messaging APIs and AI agents.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${plexMono.variable} ${heebo.variable} dark h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {children}
        {/* Privacy-friendly, cookieless — no consent banner needed. */}
        <Analytics />
      </body>
    </html>
  );
}
