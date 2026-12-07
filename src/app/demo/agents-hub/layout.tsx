import { Bot } from "lucide-react";
import { agents } from "./_data/fixtures";

/**
 * מסגרת עצמאית לדמו. הראוט מוצג בתוך iframe באתר, ולכן הוא נושא את הכרום
 * שלו ולא מסתמך על הכותרת של האתר. תג "נתונים סינתטיים" יושב בסרגל העליון
 * שבתוך העמוד — אילוץ קשיח.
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
      lang="he"
      className="flex min-h-screen bg-ink-950 font-hebrew text-fg"
    >
      <aside className="hidden w-[260px] shrink-0 flex-col border-l border-ink-800 bg-ink-900 lg:flex">
        <div className="flex h-14 items-center gap-2.5 border-b border-ink-800 px-5">
          <Bot className="size-4 text-brand" />
          <span className="text-sm font-semibold">מרכז סוכני AI</span>
        </div>
        <div className="space-y-7 px-5 py-6">
          <div>
            <p className="font-mono text-[10px] tracking-[0.14em] text-faint uppercase">
              סוכנים פעילים
            </p>
            <p className="mt-2 font-mono text-3xl text-fg" dir="ltr">
              {active}
              <span className="text-base text-faint">/{agents.length}</span>
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] tracking-[0.14em] text-faint uppercase">
              הודעות היום
            </p>
            <p className="mt-2 font-mono text-3xl text-fg" dir="ltr">
              {todayTotal}
            </p>
          </div>
          <div className="space-y-2 border-t border-ink-800 pt-5">
            <p className="font-mono text-[10px] tracking-[0.14em] text-faint uppercase">
              תשתית
            </p>
            {["WhatsApp Business API", "Supabase", "Langfuse"].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="size-1.5 shrink-0 rounded-full bg-healthy"
                />
                <span className="font-mono text-[11px] text-subtle" dir="ltr">
                  {s}
                </span>
              </div>
            ))}
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
