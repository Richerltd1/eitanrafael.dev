/**
 * Self-contained shell for the RicherTask demo.
 *
 * Rendered inside a same-origin iframe on the case study page, so it brings its
 * own chrome and never touches the site header. The app is Hebrew, so the whole
 * subtree is `dir="rtl"`.
 */

export default function RicherTaskLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      dir="rtl"
      lang="he"
      className="theme-richertask font-hebrew flex min-h-screen bg-background text-right text-foreground"
    >
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
