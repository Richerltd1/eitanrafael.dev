import {
  BarChart3,
  Briefcase,
  Bug,
  CalendarDays,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Plus,
  Target,
  User,
} from "lucide-react";
import {
  CURRENT_WEEK,
  PROJECTS,
  SIGNED_IN,
  WEEKLY_ENTRIES,
  WORKSPACES,
} from "./_data/fixtures";

/**
 * Self-contained shell for the RicherTask demo.
 *
 * Rendered inside a same-origin iframe on the case study page, so it brings its
 * own chrome and never touches the site header. The app is Hebrew, so the whole
 * subtree is `dir="rtl"` and the navigation rail sits on the right.
 */

const NAV = [
  { label: "דשבורד", icon: LayoutDashboard },
  { label: "המשימות שלי", icon: User },
  { label: "מרחבי עבודה", icon: Briefcase },
  { label: "תכנון שבועי", icon: CalendarDays, active: true },
  { label: "בקרת תכנון שבועי", icon: BarChart3 },
  { label: "OKR חברתי", icon: Target },
] as const;

export default function RicherTaskLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const thisWeek = WEEKLY_ENTRIES.filter((e) => e.weekStart === CURRENT_WEEK);

  return (
    <div
      dir="rtl"
      className="font-hebrew flex min-h-screen bg-background text-right text-foreground"
    >
      <aside className="hidden w-56 shrink-0 flex-col border-l border-border bg-card/40 lg:flex">
        <div className="flex items-center gap-2.5 border-b border-border px-4 py-4">
          <span className="grid size-7 place-items-center rounded-md bg-violet-500/15 text-sm font-bold text-violet-300">
            ר
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm leading-tight font-semibold">
              מכללת ריצ&apos;ר
            </p>
            <p
              dir="ltr"
              className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase"
            >
              RicherTask
            </p>
          </div>
        </div>

        <nav className="px-2 py-3">
          <p className="px-2 pb-1.5 text-[11px] text-muted-foreground">
            תפריט ראשי
          </p>
          {NAV.map(({ label, icon: Icon, ...rest }) => {
            const active = "active" in rest && rest.active;
            return (
              <span
                key={label}
                className={`mb-0.5 flex items-center gap-2 rounded-md px-2 py-1.5 text-[13px] ${
                  active
                    ? "bg-violet-500/12 font-medium text-violet-200"
                    : "text-muted-foreground"
                }`}
              >
                <Icon
                  className={`size-3.5 ${active ? "text-violet-300" : ""}`}
                />
                {label}
              </span>
            );
          })}
        </nav>

        <div className="border-t border-border px-2 py-3">
          <div className="flex items-center justify-between px-2 pb-1.5">
            <p className="text-[11px] text-muted-foreground">מרחבי עבודה</p>
            <Plus className="size-3 text-muted-foreground" />
          </div>
          {WORKSPACES.map((w) => {
            const count = thisWeek.filter(
              (e) => e.workspaceId === w.id && e.status !== "carried_over",
            ).length;
            return (
              <span
                key={w.id}
                className="flex items-center gap-2 rounded-md px-2 py-1.5 text-[12.5px] text-muted-foreground"
              >
                <Briefcase className="size-3.5 shrink-0" />
                <span className="truncate">{w.name}</span>
                <span className="mr-auto font-mono text-[10px] text-muted-foreground/70">
                  {count}
                </span>
              </span>
            );
          })}
        </div>

        <div className="border-t border-border px-2 py-3">
          <div className="flex items-center justify-between px-2 pb-1.5">
            <p className="text-[11px] text-muted-foreground">פרויקטים</p>
            <Plus className="size-3 text-muted-foreground" />
          </div>
          {PROJECTS.slice(0, 5).map((p) => (
            <span
              key={p.id}
              className="flex items-center gap-2 rounded-md px-2 py-1.5 text-[12.5px] text-muted-foreground"
            >
              <FolderKanban className="size-3.5 shrink-0" />
              <span className="truncate">{p.name}</span>
            </span>
          ))}
        </div>

        <div className="mt-auto border-t border-border px-3 py-3">
          <div className="flex items-center gap-2.5">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-[11px] font-medium">
              {SIGNED_IN.initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12.5px] leading-tight">
                {SIGNED_IN.name}
              </p>
              <p className="truncate text-[10.5px] text-muted-foreground">
                {SIGNED_IN.title}
              </p>
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-3 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <Bug className="size-3" />
              דווח על תקלה
            </span>
            <span className="flex items-center gap-1">
              <LogOut className="size-3" />
              התנתק
            </span>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">{children}</div>

      <p className="font-hebrew fixed bottom-3 left-3 z-50 rounded-full border border-warn/30 bg-warn/10 px-3 py-1 text-[10px] tracking-wide text-warn">
        דמו — נתונים סינתטיים
      </p>
    </div>
  );
}
