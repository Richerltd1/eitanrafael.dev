import type { Metadata } from "next";
import Link from "next/link";
import "./_shared/mockups.css";

export const metadata: Metadata = {
  title: "Redesign mockups",
  robots: { index: false, follow: false },
};

/** Branch-only review pages for the poster redesign. Deleted before merge. */
export default function MockupsLayout({ children }: LayoutProps<"/mockups">) {
  return (
    <>
      {children}
      <nav
        aria-label="Mockups"
        className="fixed right-3 bottom-3 z-50 flex items-center gap-1 rounded-md bg-black/80 p-1 font-mono text-[11px] text-white"
      >
        <span className="px-2 opacity-70">Mockup</span>
        {["a", "b", "c"].map((m) => (
          <Link
            key={m}
            href={`/mockups/${m}`}
            className="rounded px-2 py-1 text-white uppercase no-underline hover:bg-white/20"
          >
            {m}
          </Link>
        ))}
      </nav>
    </>
  );
}
