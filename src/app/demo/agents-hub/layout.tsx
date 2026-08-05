import { Bot } from "lucide-react";
import { agents } from "./_data/fixtures";

/**
 * מסגרת עצמאית לדמו. הראוט הזה מוצג בתוך iframe באתר, ולכן הוא נושא
 * את הכרום שלו ולא מסתמך על הכותרת של האתר.
 */
export default function AgentsHubLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const active = agents.filter((a) => a.status === "active").length;
  const todayTotal = agents.reduce((sum, a) => sum + a.today, 0);

  return (
    <div
      dir="rtl"
      className="flex min-h-screen bg-background font-hebrew text-foreground"
    >
      <aside className="hidden w-56 shrink-0 flex-col border-l border-border bg-card/40 lg:flex">
        <div className="flex items-center gap-2.5 border-b border-border px-5 py-4">
          <Bot className="size-4 text-healthy" />
          <span className="text-sm font-medium">מרכז סוכני AI</span>
        </div>
        <div className="space-y-6 px-5 py-6">
          <div>
            <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
              סוכנים פעילים
            </p>
            <p className="mt-2 font-mono text-3xl">
              {active}
              <span className="text-base text-muted-foreground">
                /{agents.length}
              </span>
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
              הודעות היום
            </p>
            <p className="mt-2 font-mono text-3xl">{todayTotal}</p>
          </div>
          <div className="space-y-2 border-t border-border pt-5">
            <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
              תשתית
            </p>
            {["WhatsApp Business API", "Supabase", "Langfuse"].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-healthy" />
                <span className="font-mono text-[11px] text-muted-foreground">
                  {s}
                </span>
              </div>
            ))}
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">{children}</div>

      <p className="fixed bottom-3 left-3 z-50 rounded-full border border-warn/30 bg-warn/10 px-3 py-1 font-mono text-[10px] text-warn">
        דמו — נתונים סינתטיים
      </p>
    </div>
  );
}
