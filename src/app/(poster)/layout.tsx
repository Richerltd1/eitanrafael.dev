import { Geist, Geist_Mono, League_Gothic } from "next/font/google";
import "./poster.css";

/* The poster faces load here, not in the root layout, so only the home page
   and the case studies preload them; the demo clones keep their own fonts. */
const gothic = League_Gothic({
  subsets: ["latin"],
  variable: "--ff-gothic",
  display: "swap",
});
const geist = Geist({
  subsets: ["latin"],
  variable: "--ff-geist",
  display: "swap",
});
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--ff-geist-mono",
  display: "swap",
});

/** The poster world: cobalt, cream and black, League Gothic over Geist
 *  (ADR 0004). Everything under this route group shares it. */
export default function PosterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${gothic.variable} ${geist.variable} ${geistMono.variable} poster-root flex flex-1 flex-col bg-paper font-geist text-ink`}
    >
      {children}
    </div>
  );
}
