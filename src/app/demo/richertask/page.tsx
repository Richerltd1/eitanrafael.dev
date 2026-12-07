"use client";

import { useCallback, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  LayoutGrid,
  LayoutList,
  MessageCircle,
  Search,
  Timer,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { KpiTile } from "@/components/demo/kpi-tile";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { TaskDetail } from "./_components/task-detail";
import { WeeklyBoard } from "./_components/weekly-board";
import { WhatsAppSettings } from "./_components/whatsapp-settings";
import { WhatsAppToast, type WaToast } from "./_components/whatsapp-send";
import {
  CURRENT_WEEK,
  DAY_NAMES,
  DAY_SHORT,
  DEADLINE_COUNTDOWN,
  PEOPLE,
  PRIORITY_LABEL,
  PRIORITY_TONE,
  PROJECTS,
  SIGNED_IN,
  STATUS_LABEL,
  STATUS_TONE,
  TODAY_LABEL,
  WEEKLY_ENTRIES,
  WEEKS,
  WORKSPACES,
  completionRate,
  dayDate,
  insights,
  deadlineDate,
  isOverdue,
  nextWeekOf,
  personById,
  projectById,
  rateBar,
  rateTone,
  rateVerdict,
  weekOf,
  weekRange,
  workspaceById,
  type Priority,
  type WeeklyEntry,
  type WeeklyStatus,
} from "./_data/fixtures";
import {
  DEFAULT_NOTIFY,
  recipientsFor,
  type ProjectNotify,
} from "./_data/whatsapp";

const STATUS_CHIPS: { value: WeeklyStatus; icon: typeof Clock }[] = [
  { value: "planned", icon: Clock },
  { value: "in_progress", icon: Timer },
  { value: "completed", icon: CheckCircle2 },
  { value: "not_completed", icon: XCircle },
  { value: "carried_over", icon: ArrowLeft },
];

function stamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** מספר עם סימן מינוס אמיתי, לשינויים. */
function signed(n: number, digits: number): string {
  return `${n < 0 ? "\u2212" : "+"}${Math.abs(n).toFixed(digits)}`;
}

function Ring({ pct }: { pct: number }) {
  const r = 17;
  const c = 2 * Math.PI * r;
  const stroke =
    pct >= 80 ? "stroke-healthy" : pct >= 50 ? "stroke-warn" : "stroke-fault";
  return (
    <span className="relative grid size-11 shrink-0 place-items-center">
      <svg viewBox="0 0 44 44" className="size-11 -rotate-90">
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          strokeWidth="3.5"
          className="stroke-muted"
        />
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
          className={cn("transition-all duration-700", stroke)}
        />
      </svg>
      <span
        className={cn(
          "absolute font-mono text-[11px] font-medium",
          rateTone(pct),
        )}
      >
        {pct}
      </span>
    </span>
  );
}

function Kpi({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint: string;
  tone?: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2.5">
      <p className="text-[10.5px] text-muted-foreground">{label}</p>
      <p className={cn("mt-1 font-mono text-xl leading-none", tone)}>{value}</p>
      <p className="mt-1.5 text-[10.5px] text-muted-foreground">{hint}</p>
    </div>
  );
}

export default function RicherTaskDemo() {
  const [entries, setEntries] = useState<WeeklyEntry[]>(WEEKLY_ENTRIES);
  const [weekStart, setWeekStart] = useState(CURRENT_WEEK);
  const [grouping, setGrouping] = useState<"day" | "status">("day");
  const [workspaceId, setWorkspaceId] = useState("all");
  const [projectId, setProjectId] = useState("all");
  const [priority, setPriority] = useState("all");
  const [dayFilter, setDayFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [listWeek, setListWeek] = useState("all");
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [tab, setTab] = useState("board");
  const [notify, setNotify] =
    useState<Record<string, ProjectNotify>>(DEFAULT_NOTIFY);
  const [waProject, setWaProject] = useState(PROJECTS[0].id);
  const [toast, setToast] = useState<WaToast | null>(null);

  const week = weekOf(weekStart);
  const nextWeekStart = nextWeekOf(weekStart);

  /* ------------------------------------------------------------- mutations  */

  /**
   * The point of the demo: completing a task sends the real "status updated"
   * WhatsApp template to the project's recipients, unless the project has
   * that notification switched off.
   */
  function notifyDone(entry: WeeklyEntry) {
    const settings = notify[entry.projectId];
    const done = { ...entry, status: "completed" as WeeklyStatus };
    const key = Date.now();
    if (!settings?.events.done) {
      setToast({ kind: "skipped", key, entry: done, reason: "off" });
      return;
    }
    const to = recipientsFor("done", done, settings);
    setToast(
      to.length === 0
        ? { kind: "skipped", key, entry: done, reason: "nobody" }
        : { kind: "sent", send: { key, event: "done", entry: done, to } },
    );
  }

  const closeToast = useCallback(() => setToast(null), []);

  function openWhatsApp(projectId: string) {
    setWaProject(projectId);
    setTab("whatsapp");
    setToast(null);
  }

  function toggle(id: string) {
    const entry = entries.find((e) => e.id === id);
    if (entry && entry.status !== "completed") notifyDone(entry);
    setEntries((prev) =>
      prev.map((e) =>
        e.id === id
          ? { ...e, status: e.status === "completed" ? "planned" : "completed" }
          : e,
      ),
    );
  }

  function setStatus(id: string, status: WeeklyStatus) {
    const entry = entries.find((e) => e.id === id);
    if (entry && status === "completed" && entry.status !== "completed")
      notifyDone(entry);
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
  }

  /**
   * Move a task to a different day inside the same week. Distinct from
   * `move`, which carries a task into the *next* week and leaves a
   * carried_over tombstone behind — this is a plain reschedule.
   */
  function moveToDay(id: string, day: number) {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, day } : e)));
  }

  /**
   * Carry a task into the following week: the current row becomes a
   * `carried_over` tombstone and a fresh `planned` row appears in the next week
   * on the chosen day, keeping the task id and the manager notes.
   */
  function move(id: string, day: number) {
    setEntries((prev) => {
      const source = prev.find((e) => e.id === id);
      if (!source) return prev;
      const target = nextWeekOf(source.weekStart);
      if (!target) return prev;

      const carried: WeeklyEntry = {
        ...source,
        id: `${source.id}-c${target.replace(/-/g, "")}`,
        weekStart: target,
        day,
        status: "planned",
        carriedFrom: source.weekStart,
        carriedTo: undefined,
      };

      return [
        ...prev.map((e) =>
          e.id === id
            ? {
                ...e,
                status: "carried_over" as WeeklyStatus,
                carriedTo: target,
              }
            : e,
        ),
        carried,
      ];
    });
  }

  function addNote(id: string, text: string) {
    setEntries((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              notes: [
                ...e.notes,
                {
                  id: `n-${e.id}-${e.notes.length + 1}`,
                  author: SIGNED_IN.name,
                  text,
                  at: stamp(),
                },
              ],
            }
          : e,
      ),
    );
  }

  /* --------------------------------------------------------------- derived  */

  const projectOptions = useMemo(
    () =>
      workspaceId === "all"
        ? PROJECTS
        : PROJECTS.filter((p) => p.workspaceId === workspaceId),
    [workspaceId],
  );

  const weekEntries = useMemo(
    () => entries.filter((e) => e.weekStart === weekStart),
    [entries, weekStart],
  );

  const scoped = useMemo(
    () =>
      weekEntries.filter(
        (e) =>
          (workspaceId === "all" || e.workspaceId === workspaceId) &&
          (projectId === "all" || e.projectId === projectId) &&
          (priority === "all" || e.priority === priority),
      ),
    [weekEntries, workspaceId, projectId, priority],
  );

  const boardEntries = useMemo(
    () =>
      scoped.filter(
        (e) =>
          (dayFilter === "all" || e.day === Number(dayFilter)) &&
          (statusFilter === "all" || e.status === statusFilter),
      ),
    [scoped, dayFilter, statusFilter],
  );

  const counted = scoped.filter((e) => e.status !== "carried_over");
  const doneCount = counted.filter((e) => e.status === "completed").length;
  const progressCount = counted.filter(
    (e) => e.status === "in_progress",
  ).length;
  const missedCount = counted.filter(
    (e) => e.status === "not_completed",
  ).length;
  const overdueCount = scoped.filter(isOverdue).length;
  const movedOut = scoped.filter((e) => e.status === "carried_over");
  const arrived = scoped.filter((e) => e.carriedFrom !== undefined);
  const rate = completionRate(scoped);

  const completionDelta =
    insights.completionSeries.at(-1)! - insights.completionSeries.at(-2)!;

  /** השלמה לפי סביבת עבודה לשבוע שנבחר — בלי מסננים, כדי שההשוואה תהיה הוגנת. */
  const perWorkspace = useMemo(
    () =>
      WORKSPACES.map((ws) => {
        const own = weekEntries.filter((e) => e.workspaceId === ws.id);
        return {
          ws,
          total: own.filter((e) => e.status !== "carried_over").length,
          done: own.filter((e) => e.status === "completed").length,
          rolled: own.filter((e) => e.status === "carried_over").length,
          pct: completionRate(own),
        };
      })
        .filter((row) => row.total + row.rolled > 0)
        .sort((a, b) => b.pct - a.pct),
    [weekEntries],
  );

  const perPerson = useMemo(() => {
    return PEOPLE.map((person) => {
      const own = counted.filter((e) => e.assigneeId === person.id);
      const done = own.filter((e) => e.status === "completed").length;
      return {
        person,
        total: own.length,
        done,
        pct: own.length === 0 ? 0 : Math.round((done / own.length) * 100),
      };
    })
      .filter((row) => row.total > 0)
      .sort((a, b) => b.pct - a.pct || b.total - a.total);
  }, [counted]);

  const filtersActive =
    workspaceId !== "all" ||
    projectId !== "all" ||
    priority !== "all" ||
    dayFilter !== "all" ||
    statusFilter !== "all";

  const listRows = useMemo(() => {
    const q = query.trim();
    return entries
      .filter(
        (e) =>
          (listWeek === "all" || e.weekStart === listWeek) &&
          (workspaceId === "all" || e.workspaceId === workspaceId) &&
          (projectId === "all" || e.projectId === projectId) &&
          (priority === "all" || e.priority === priority) &&
          (statusFilter === "all" || e.status === statusFilter) &&
          (q === "" ||
            e.title.includes(q) ||
            (projectById(e.projectId)?.name.includes(q) ?? false) ||
            (personById(e.assigneeId)?.name.includes(q) ?? false)),
      )
      .sort(
        (a, b) =>
          a.weekStart.localeCompare(b.weekStart) ||
          a.day - b.day ||
          a.title.localeCompare(b.title, "he"),
      );
  }, [
    entries,
    listWeek,
    workspaceId,
    projectId,
    priority,
    statusFilter,
    query,
  ]);

  const active = entries.find((e) => e.id === activeId) ?? null;
  const selectedWorkspace = workspaceById(workspaceId);

  function clearFilters() {
    setWorkspaceId("all");
    setProjectId("all");
    setPriority("all");
    setDayFilter("all");
    setStatusFilter("all");
  }

  /* ------------------------------------------------------------------ view  */

  return (
    <>
      <header className="border-b border-ink-800 bg-ink-900 px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <CalendarDays className="size-5 text-brand" />
          <div>
            <h1 className="text-base leading-tight font-semibold">
              תכנון שבועי
            </h1>
            <p className="text-[11.5px] text-muted-foreground">
              מכללת ריצ&apos;ר · חמישה ימי עבודה, יעד שבועי ביום חמישי
            </p>
          </div>
          <Badge
            variant="outline"
            className="h-5 rounded-sm border-transparent bg-ink-800 px-2 text-[10.5px] text-subtle"
          >
            {selectedWorkspace
              ? selectedWorkspace.departmentLabel
              : "כל המחלקות"}
          </Badge>
          <span
            className="ms-auto font-mono text-[10.5px] text-faint"
            dir="ltr"
          >
            {TODAY_LABEL}
          </span>
          {/* מרובע וללא מסגרת — צורת ה-pill המעוגלת שמורה לכפתורים. */}
          <span className="rounded-sm bg-ink-800 px-2 py-1 font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">
            נתונים סינתטיים
          </span>
        </div>
      </header>

      <div className="min-w-0 flex-1 overflow-auto px-5 py-4">
        {/* ------------------------------------------------------ week pager */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-border bg-card px-3 py-2.5">
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="שבוע קודם"
              disabled={WEEKS[0].start === weekStart}
              onClick={() => {
                const i = WEEKS.findIndex((w) => w.start === weekStart);
                if (i > 0) setWeekStart(WEEKS[i - 1].start);
              }}
            >
              <ChevronRight className="size-3.5" />
            </Button>
            <span
              className="min-w-28 text-center font-mono text-[12px]"
              dir="ltr"
            >
              {weekRange(weekStart)}
            </span>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="שבוע הבא"
              disabled={nextWeekStart === undefined}
              onClick={() => nextWeekStart && setWeekStart(nextWeekStart)}
            >
              <ChevronLeft className="size-3.5" />
            </Button>
          </div>

          <Badge
            variant="outline"
            className={cn(
              "h-5 px-2 text-[10.5px]",
              week?.offset === 0
                ? "border-brand/30 bg-brand/10 text-subtle"
                : "border-border text-muted-foreground",
            )}
          >
            {week?.relative}
          </Badge>

          <span className="h-4 w-px bg-border" />

          <div className="flex items-center gap-1">
            {WEEKS.map((w) => (
              <button
                key={w.start}
                type="button"
                onClick={() => setWeekStart(w.start)}
                className={cn(
                  "rounded-full border px-2 py-0.5 text-[10.5px] transition-colors",
                  w.start === weekStart
                    ? "border-brand/40 bg-brand/15 text-fg"
                    : "border-border text-muted-foreground hover:bg-muted/50",
                )}
              >
                {w.relative}
              </button>
            ))}
          </div>

          <div className="mr-auto flex items-center gap-3">
            <div className="text-left">
              <p className="text-[10.5px] text-muted-foreground">
                יעד השבוע · יום חמישי{" "}
                <span className="font-mono" dir="ltr">
                  {deadlineDate(weekStart)}
                </span>
              </p>
              <p
                className={cn(
                  "text-[11.5px]",
                  week && week.offset < 0
                    ? "text-muted-foreground"
                    : week?.offset === 0
                      ? "text-warn"
                      : "text-muted-foreground",
                )}
              >
                {week && week.offset < 0
                  ? "השבוע נסגר · הנתונים לקריאה"
                  : week?.offset === 0
                    ? `נותרו ${DEADLINE_COUNTDOWN}`
                    : "שבוע עתידי · בתכנון"}
              </p>
            </div>
            <Ring pct={rate} />
          </div>
        </div>

        {/* ----------------------------------------------------------- KPIs */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          <Kpi
            label="סה״כ משימות"
            value={String(counted.length)}
            hint={`${scoped.length} רשומות שבועיות`}
          />
          <Kpi
            label="הושלמו"
            value={String(doneCount)}
            tone="text-healthy"
            hint={`${rate}% מהשבוע`}
          />
          <Kpi
            label="בתהליך"
            value={String(progressCount)}
            tone="text-warn"
            hint={`${overdueCount} עברו את יום היעד`}
          />
          <Kpi
            label="לא הושלמו"
            value={String(missedCount)}
            tone="text-fault"
            hint={`${arrived.length} הועברו לכאן משבוע קודם`}
          />
          <Kpi
            label="אחוז השלמה"
            value={`${rate}%`}
            tone={rateTone(rate)}
            hint={rateVerdict(rate)}
          />
        </div>

        <Tabs
          value={tab}
          onValueChange={(v) => {
            setTab(String(v));
            setToast(null);
          }}
          className="mt-4"
        >
          <TabsList>
            <TabsTrigger value="board">לוח שבועי</TabsTrigger>
            <TabsTrigger value="list">כל המשימות</TabsTrigger>
            <TabsTrigger value="trends">מגמות</TabsTrigger>
            <TabsTrigger value="whatsapp">
              <MessageCircle className="size-3.5 text-healthy" />
              התראות WhatsApp
            </TabsTrigger>
          </TabsList>

          {/* ------------------------------------------------------- board */}
          <TabsContent value="board" className="mt-3">
            <div className="space-y-2">
              <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 rounded-md border border-healthy/25 bg-healthy/6 px-3 py-2 text-[12px] text-subtle">
                <MessageCircle className="size-3.5 shrink-0 text-healthy" />
                <span>
                  סמנו משימה כהושלמה, והודעת WhatsApp יוצאת לנמעני הפרויקט.
                </span>
                <button
                  type="button"
                  onClick={() => setTab("whatsapp")}
                  className="text-fg underline decoration-healthy/60 underline-offset-4 transition-colors hover:decoration-healthy"
                >
                  מי מקבל מה
                </button>
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="text-[11px] text-muted-foreground">
                  סנן לפי יום:
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setDayFilter("all")}
                    className={cn(
                      "rounded-md border px-2 py-0.5 text-[11px] transition-colors",
                      dayFilter === "all"
                        ? "border-brand/40 bg-brand/15 text-fg"
                        : "border-border text-muted-foreground hover:bg-muted/50",
                    )}
                  >
                    הכל
                  </button>
                  {DAY_SHORT.map((short, day) => {
                    const count = scoped.filter((e) => e.day === day).length;
                    const on = dayFilter === String(day);
                    return (
                      <button
                        key={short}
                        type="button"
                        onClick={() => setDayFilter(on ? "all" : String(day))}
                        className={cn(
                          "flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] transition-colors",
                          on
                            ? "border-brand/40 bg-brand/15 text-fg"
                            : "border-border text-muted-foreground hover:bg-muted/50",
                        )}
                      >
                        {short}
                        <span className="font-mono text-[9.5px] opacity-70">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mr-auto flex items-center gap-1 rounded-lg border border-border p-0.5">
                  <button
                    type="button"
                    onClick={() => setGrouping("day")}
                    className={cn(
                      "flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] transition-colors",
                      grouping === "day"
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground",
                    )}
                  >
                    <LayoutList className="size-3" />
                    לפי ימים
                  </button>
                  <button
                    type="button"
                    onClick={() => setGrouping("status")}
                    className={cn(
                      "flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] transition-colors",
                      grouping === "status"
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground",
                    )}
                  >
                    <LayoutGrid className="size-3" />
                    לפי סטטוס
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Select
                  value={workspaceId}
                  onValueChange={(v) => {
                    setWorkspaceId(v ?? "all");
                    setProjectId("all");
                  }}
                >
                  <SelectTrigger size="sm" className="w-44 text-[11.5px]">
                    <span data-slot="select-value" className="flex flex-1">
                      {workspaceId === "all"
                        ? "כל מרחבי העבודה"
                        : (WORKSPACES.find((w) => w.id === workspaceId)?.name ??
                          "כל מרחבי העבודה")}
                    </span>
                  </SelectTrigger>
                  <SelectContent dir="rtl" className="font-hebrew text-right">
                    <SelectItem value="all">כל מרחבי העבודה</SelectItem>
                    {WORKSPACES.map((w) => (
                      <SelectItem key={w.id} value={w.id}>
                        {w.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={projectId}
                  onValueChange={(v) => setProjectId(v ?? "all")}
                >
                  <SelectTrigger size="sm" className="w-52 text-[11.5px]">
                    <span data-slot="select-value" className="flex flex-1">
                      {projectId === "all"
                        ? "כל הפרויקטים"
                        : (projectOptions.find((p) => p.id === projectId)
                            ?.name ?? "כל הפרויקטים")}
                    </span>
                  </SelectTrigger>
                  <SelectContent dir="rtl" className="font-hebrew text-right">
                    <SelectItem value="all">כל הפרויקטים</SelectItem>
                    {projectOptions.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={priority}
                  onValueChange={(v) => setPriority(v ?? "all")}
                >
                  <SelectTrigger size="sm" className="w-32 text-[11.5px]">
                    <span data-slot="select-value" className="flex flex-1">
                      {priority === "all"
                        ? "כל העדיפויות"
                        : `עדיפות ${PRIORITY_LABEL[priority as keyof typeof PRIORITY_LABEL]}`}
                    </span>
                  </SelectTrigger>
                  <SelectContent dir="rtl" className="font-hebrew text-right">
                    <SelectItem value="all">כל העדיפויות</SelectItem>
                    {(["High", "Medium", "Low"] as Priority[]).map((p) => (
                      <SelectItem key={p} value={p}>
                        עדיפות {PRIORITY_LABEL[p]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {filtersActive && (
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={clearFilters}
                    className="text-[11px] text-muted-foreground"
                  >
                    <X className="size-3" />
                    נקה את כל הסינונים
                  </Button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setStatusFilter("all")}
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-[11px] transition-colors",
                    statusFilter === "all"
                      ? "border-brand/40 bg-brand/15 text-fg"
                      : "border-border text-muted-foreground hover:bg-muted/50",
                  )}
                >
                  כל המשימות
                  <span className="mr-1 font-mono text-[9.5px] opacity-70">
                    {scoped.length}
                  </span>
                </button>
                {STATUS_CHIPS.map(({ value, icon: Icon }) => {
                  const count = scoped.filter((e) => e.status === value).length;
                  const on = statusFilter === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setStatusFilter(on ? "all" : value)}
                      className={cn(
                        "flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] transition-colors",
                        on
                          ? STATUS_TONE[value].chip
                          : "border-border text-muted-foreground hover:bg-muted/50",
                      )}
                    >
                      <Icon className="size-3" />
                      {STATUS_LABEL[value]}
                      <span className="font-mono text-[9.5px] opacity-70">
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1fr)_236px]">
              <WeeklyBoard
                entries={boardEntries}
                grouping={grouping}
                weekStart={weekStart}
                nextWeekStart={nextWeekStart}
                filtered={filtersActive}
                onToggle={toggle}
                onStatus={setStatus}
                onMove={move}
                onMoveToDay={moveToDay}
                onOpen={setActiveId}
              />

              <aside className="space-y-3">
                <div className="rounded-lg border border-border bg-card px-3 py-2.5">
                  <p className="flex items-center gap-1.5 text-[11.5px] font-medium">
                    <Users className="size-3.5 text-muted-foreground" />
                    התקדמות עובדים
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {perPerson.map(({ person, total, done, pct }) => (
                      <div key={person.id}>
                        <div className="flex items-center gap-1.5">
                          <span className="grid size-4.5 shrink-0 place-items-center rounded-full bg-muted text-[9px]">
                            {person.initials}
                          </span>
                          <span className="truncate text-[11.5px]">
                            {person.name}
                          </span>
                          <span className="mr-auto font-mono text-[10px] text-muted-foreground">
                            {done}/{total}
                          </span>
                        </div>
                        <div className="mt-1 h-1 overflow-hidden rounded-full bg-muted">
                          <div
                            className={cn(
                              "h-full rounded-full transition-all duration-500",
                              rateBar(pct),
                            )}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                    {perPerson.length === 0 && (
                      <p className="text-[11px] text-muted-foreground">
                        אין עובדים בקטגוריה זו
                      </p>
                    )}
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-card px-3 py-2.5">
                  <p className="flex items-center gap-1.5 text-[11.5px] font-medium">
                    <ArrowLeft className="size-3.5 text-brand" />
                    הועברו לשבוע הבא
                    <span className="mr-auto font-mono text-[10px] text-muted-foreground">
                      {movedOut.length}
                    </span>
                  </p>
                  <div className="mt-2 space-y-1.5">
                    {movedOut.map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        onClick={() => setActiveId(e.id)}
                        className="block w-full text-right text-[11px] text-muted-foreground hover:text-foreground"
                      >
                        <span className="line-clamp-1">{e.title}</span>
                        {e.carriedTo && (
                          <span className="font-mono text-[9.5px] text-brand/80">
                            {weekRange(e.carriedTo)}
                          </span>
                        )}
                      </button>
                    ))}
                    {movedOut.length === 0 && (
                      <p className="text-[11px] text-muted-foreground">
                        לא הועברו משימות מהשבוע הזה
                      </p>
                    )}
                  </div>
                </div>

                {overdueCount > 0 && (
                  <div className="rounded-lg border border-fault/25 bg-fault/5 px-3 py-2.5">
                    <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-fault">
                      <AlertTriangle className="size-3.5" />
                      עברו את יום היעד
                      <span className="mr-auto font-mono text-[10px]">
                        {overdueCount}
                      </span>
                    </p>
                    <p className="mt-1.5 text-[10.5px] leading-relaxed text-muted-foreground">
                      משימות פתוחות שהיום המתוכנן שלהן חלף. ביום חמישי בחצות הן
                      יסומנו אוטומטית כ״לא הושלם״.
                    </p>
                  </div>
                )}
              </aside>
            </div>
          </TabsContent>

          {/* -------------------------------------------------------- list */}
          <TabsContent value="list" className="mt-3 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-52 flex-1">
                <Search className="absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="חפש משימה, פרויקט או אחראי..."
                  className="pr-8 text-[12px]"
                />
              </div>
              <Select
                value={listWeek}
                onValueChange={(v) => setListWeek(v ?? "all")}
              >
                <SelectTrigger size="sm" className="w-40 text-[11.5px]">
                  <span data-slot="select-value" className="flex flex-1">
                    {listWeek === "all"
                      ? "כל השבועות"
                      : (WEEKS.find((w) => w.start === listWeek)?.relative ??
                        "כל השבועות")}
                  </span>
                </SelectTrigger>
                <SelectContent dir="rtl" className="font-hebrew text-right">
                  <SelectItem value="all">כל השבועות</SelectItem>
                  {WEEKS.map((w) => (
                    <SelectItem key={w.start} value={w.start}>
                      {w.relative} · {weekRange(w.start)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={statusFilter}
                onValueChange={(v) => setStatusFilter(v ?? "all")}
              >
                <SelectTrigger size="sm" className="w-32 text-[11.5px]">
                  <span data-slot="select-value" className="flex flex-1">
                    {statusFilter === "all"
                      ? "כל הסטטוסים"
                      : STATUS_LABEL[statusFilter as keyof typeof STATUS_LABEL]}
                  </span>
                </SelectTrigger>
                <SelectContent dir="rtl" className="font-hebrew text-right">
                  <SelectItem value="all">כל הסטטוסים</SelectItem>
                  {STATUS_CHIPS.map(({ value }) => (
                    <SelectItem key={value} value={value}>
                      {STATUS_LABEL[value]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="font-mono text-[11px] text-muted-foreground">
                {listRows.length} / {entries.length}
              </span>
            </div>

            <div className="overflow-hidden rounded-lg border border-border">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="text-right text-[10.5px] font-normal text-muted-foreground">
                      משימה
                    </TableHead>
                    <TableHead className="text-right text-[10.5px] font-normal text-muted-foreground">
                      פרויקט
                    </TableHead>
                    <TableHead className="text-right text-[10.5px] font-normal text-muted-foreground">
                      אחראי
                    </TableHead>
                    <TableHead className="text-right text-[10.5px] font-normal text-muted-foreground">
                      עדיפות
                    </TableHead>
                    <TableHead className="text-right text-[10.5px] font-normal text-muted-foreground">
                      סטטוס שבועי
                    </TableHead>
                    <TableHead className="text-right text-[10.5px] font-normal text-muted-foreground">
                      יעד
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {listRows.map((e) => {
                    const tone = STATUS_TONE[e.status];
                    return (
                      <TableRow
                        key={e.id}
                        onClick={() => setActiveId(e.id)}
                        className="cursor-pointer"
                      >
                        <TableCell className="max-w-72">
                          <span
                            className={cn(
                              "block truncate text-[12px]",
                              e.status === "completed" &&
                                "text-muted-foreground line-through",
                            )}
                          >
                            {e.title}
                          </span>
                          <span className="font-mono text-[9.5px] text-muted-foreground">
                            {e.taskId}
                          </span>
                        </TableCell>
                        <TableCell className="max-w-40">
                          <span className="block truncate text-[11.5px] text-muted-foreground">
                            {projectById(e.projectId)?.name}
                          </span>
                        </TableCell>
                        <TableCell className="text-[11.5px] whitespace-nowrap text-muted-foreground">
                          {personById(e.assigneeId)?.name}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={cn(
                              "h-4.5 px-1.5 text-[10px]",
                              PRIORITY_TONE[e.priority],
                            )}
                          >
                            {PRIORITY_LABEL[e.priority]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "flex items-center gap-1.5 text-[11px]",
                              tone.text,
                            )}
                          >
                            <span
                              className={cn("size-1.5 rounded-full", tone.dot)}
                            />
                            {STATUS_LABEL[e.status]}
                          </span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <span
                            className="font-mono text-[11px] text-muted-foreground"
                            dir="ltr"
                          >
                            {dayDate(e.weekStart, e.day)}
                          </span>
                          <span className="mr-1.5 text-[10.5px] text-muted-foreground">
                            {DAY_NAMES[e.day]}
                          </span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {listRows.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-10 text-center text-[12px] text-muted-foreground"
                      >
                        לא נמצאו משימות התואמות לחיפוש
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
          <TabsContent value="trends" className="mt-3 space-y-3">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
              <KpiTile
                label="נסגרו במועד, מתוך המשימות שנסגרו"
                value={`${insights.onTimeSeries.at(-1)}%`}
                delta={`${signed(insights.onTimeSeries.at(-1)! - insights.onTimeSeries.at(-2)!, 1)} pt`}
                direction="up"
                tone="good"
                series={insights.onTimeSeries}
                caption="מול שבוע שעבר"
              />
              <KpiTile
                label="משימות שגולגלו לשבוע הזה"
                value={String(insights.carriedInSeries.at(-1))}
                delta={signed(
                  insights.carriedInSeries.at(-1)! -
                    insights.carriedInSeries.at(-2)!,
                  0,
                )}
                direction="up"
                tone="bad"
                series={insights.carriedInSeries}
                caption="מול שבוע שעבר"
              />
              <KpiTile
                label="גיל ממוצע של משימה פתוחה (ימים)"
                value={String(insights.openAgeSeries.at(-1))}
                delta={signed(
                  insights.openAgeSeries.at(-1)! -
                    insights.openAgeSeries.at(-2)!,
                  1,
                )}
                direction="up"
                tone="bad"
                series={insights.openAgeSeries}
                caption="ימים מול שבוע שעבר"
              />
              <KpiTile
                label="אחוז השלמה, שבועות שנסגרו"
                value={`${insights.completionSeries.at(-1)}%`}
                delta={`${signed(completionDelta, 0)} pt`}
                direction={
                  completionDelta > 0
                    ? "up"
                    : completionDelta < 0
                      ? "down"
                      : "flat"
                }
                tone={
                  completionDelta > 0
                    ? "good"
                    : completionDelta < 0
                      ? "bad"
                      : "flat"
                }
                series={insights.completionSeries}
                caption="מול השבוע שלפניו"
              />
            </div>

            <div className="rounded-lg border border-border bg-card px-4 py-3.5">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <p className="text-[12px] font-medium">השלמה לפי סביבת עבודה</p>
                <p className="font-mono text-[10.5px] text-muted-foreground">
                  {weekRange(weekStart)}
                </p>
              </div>
              <ul className="mt-3 space-y-2.5">
                {perWorkspace.map(({ ws, total, done, rolled, pct }) => (
                  <li
                    key={ws.id}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[12rem_minmax(0,1fr)_10rem]"
                  >
                    <span className="truncate text-[11.5px]">{ws.name}</span>
                    <span
                      aria-hidden
                      className="col-span-2 row-start-2 h-1.5 overflow-hidden rounded-full bg-muted sm:col-span-1 sm:row-start-auto"
                    >
                      <span
                        className={cn(
                          "block h-full rounded-full",
                          rateBar(pct),
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </span>
                    <span className="flex items-baseline justify-end gap-2 font-mono text-[10.5px] text-muted-foreground tabular-nums sm:w-40">
                      <span className={rateTone(pct)}>{pct}%</span>
                      <span dir="ltr">
                        {done}/{total}
                      </span>
                      {rolled > 0 && (
                        <span className="font-sans text-brand/80">
                          {rolled} גולגלו
                        </span>
                      )}
                    </span>
                  </li>
                ))}
                {perWorkspace.length === 0 && (
                  <li className="text-[11px] text-muted-foreground">
                    אין משימות בשבוע הזה
                  </li>
                )}
              </ul>
            </div>
          </TabsContent>

          {/* ---------------------------------------------------- whatsapp */}
          <TabsContent value="whatsapp" className="mt-3">
            <WhatsAppSettings
              notify={notify}
              onChange={(projectId, next) =>
                setNotify((prev) => ({ ...prev, [projectId]: next }))
              }
              selectedId={waProject}
              onSelect={setWaProject}
              entries={entries}
            />
          </TabsContent>
        </Tabs>
      </div>

      {toast && (
        <WhatsAppToast
          key={toast.kind === "sent" ? toast.send.key : toast.key}
          toast={toast}
          onClose={closeToast}
          onOpenSettings={openWhatsApp}
        />
      )}

      <TaskDetail
        entry={active}
        onClose={() => setActiveId(null)}
        onAddNote={addNote}
      />
    </>
  );
}
