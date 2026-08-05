import { Activity } from "lucide-react";
import { estate, platformBreakdown } from "./_data/fixtures";

/** Status is never colour alone — each state carries its own glyph. */
const HEALTH_ROWS = [
  { label: "healthy", glyph: "●", count: estate.healthy, tone: "text-healthy" },
  { label: "degraded", glyph: "▲", count: estate.warning, tone: "text-warn" },
  { label: "failing", glyph: "✕", count: estate.failing, tone: "text-fault" },
] as const;

/**
 * Self-contained shell for the Command Center demo.
 *
 * Rendered inside a same-origin iframe on the case study, so it carries its
 * own chrome and assumes none of the site's header or footer.
 */
export default function CommandCenterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-ink-950 font-display text-fg">
      <aside className="hidden w-[280px] shrink-0 flex-col border-r border-ink-800 bg-ink-900 lg:flex">
        <div className="flex h-14 items-center gap-2.5 border-b border-ink-800 px-5">
          <Activity className="size-4 text-brand" />
          <span className="text-sm font-semibold tracking-tight">
            Command Center
          </span>
        </div>

        <div className="space-y-7 px-5 py-6">
          <div>
            <p className="font-mono text-[10px] tracking-[0.16em] text-faint uppercase">
              Estate
            </p>
            <p className="mt-2 font-mono text-3xl text-fg">{estate.total}</p>
            <p className="font-mono text-xs text-faint">
              automations monitored
            </p>
          </div>

          <div className="space-y-2">
            <p className="font-mono text-[10px] tracking-[0.16em] text-faint uppercase">
              Health
            </p>
            {HEALTH_ROWS.map((row) => (
              <div key={row.label} className="flex items-center gap-2.5">
                <span aria-hidden className={`font-mono text-xs ${row.tone}`}>
                  {row.glyph}
                </span>
                <span className="font-mono text-xs text-subtle capitalize">
                  {row.label}
                </span>
                <span className="ml-auto font-mono text-xs text-fg">
                  {row.count}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <p className="font-mono text-[10px] tracking-[0.16em] text-faint uppercase">
              Platforms
            </p>
            {platformBreakdown.map((p) => (
              <div key={p.platform} className="flex items-center gap-2">
                <span className="font-mono text-xs text-subtle">
                  {p.platform}
                </span>
                <span className="ml-auto font-mono text-xs text-fg">
                  {p.count}
                </span>
              </div>
            ))}
          </div>

          <div>
            <p className="font-mono text-[10px] tracking-[0.16em] text-faint uppercase">
              Dependencies
            </p>
            <p className="mt-2 font-mono text-3xl text-fg">
              {estate.dependencies}
            </p>
            <p className="font-mono text-xs text-faint">inferred edges</p>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
