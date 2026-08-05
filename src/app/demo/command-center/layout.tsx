import { Activity } from "lucide-react";
import { estate, platformBreakdown } from "./_data/fixtures";

/**
 * Self-contained shell for the Command Center demo.
 *
 * This route is rendered inside a same-origin iframe on the case study page, so
 * it carries its own chrome and assumes none of the site's own header or footer.
 */
export default function CommandCenterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-card/40 lg:flex">
        <div className="flex items-center gap-2.5 border-b border-border px-5 py-4">
          <Activity className="size-4 text-healthy" />
          <span className="text-sm font-medium tracking-tight">
            Command Center
          </span>
        </div>

        <div className="space-y-6 px-5 py-6">
          <div>
            <p className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
              Estate
            </p>
            <p className="mt-2 font-mono text-3xl">{estate.total}</p>
            <p className="font-mono text-xs text-muted-foreground">
              automations monitored
            </p>
          </div>

          <div className="space-y-2">
            <p className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
              Health
            </p>
            {(
              [
                ["healthy", estate.healthy, "bg-healthy"],
                ["warning", estate.warning, "bg-warn"],
                ["failing", estate.failing, "bg-fault"],
              ] as const
            ).map(([label, count, dot]) => (
              <div key={label} className="flex items-center gap-2.5">
                <span className={`size-2 rounded-full ${dot}`} />
                <span className="font-mono text-xs text-muted-foreground capitalize">
                  {label}
                </span>
                <span className="ml-auto font-mono text-xs">{count}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <p className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
              Platforms
            </p>
            {platformBreakdown.map((p) => (
              <div key={p.platform} className="flex items-center gap-2">
                <span className="font-mono text-xs text-muted-foreground">
                  {p.platform}
                </span>
                <span className="ml-auto font-mono text-xs">{p.count}</span>
              </div>
            ))}
          </div>

          <div>
            <p className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
              Dependencies
            </p>
            <p className="mt-2 font-mono text-3xl">{estate.dependencies}</p>
            <p className="font-mono text-xs text-muted-foreground">
              inferred edges
            </p>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">{children}</div>

      <p className="fixed bottom-3 right-3 z-50 rounded-full border border-warn/30 bg-warn/10 px-3 py-1 font-mono text-[10px] tracking-wide text-warn">
        Demo — synthetic data
      </p>
    </div>
  );
}
