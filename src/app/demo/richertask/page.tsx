"use client";

import { useCallback, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  LayoutList,
  MessageCircle,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { TaskDetail } from "./_components/task-detail";
import { WeeklyBoard } from "./_components/weekly-board";
import { WhatsAppSettings } from "./_components/whatsapp-settings";
import { WhatsAppToast, type WaToast } from "./_components/whatsapp-send";
import {
  CURRENT_WEEK,
  PROJECTS,
  SIGNED_IN,
  TODAY_LABEL,
  WEEKLY_ENTRIES,
  WEEKS,
  WORKSPACES,
  completionRate,
  deadlineDate,
  isOverdue,
  nextWeekOf,
  rateTone,
  rateVerdict,
  weekOf,
  weekRange,
  type WeeklyEntry,
  type WeeklyStatus,
} from "./_data/fixtures";
import {
  DEFAULT_NOTIFY,
  recipientsFor,
  type ProjectNotify,
} from "./_data/whatsapp";

function stamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}`;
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
          (projectId === "all" || e.projectId === projectId),
      ),
    [weekEntries, workspaceId, projectId],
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
  const arrived = scoped.filter((e) => e.carriedFrom !== undefined);
  const rate = completionRate(scoped);

  const filtersActive = workspaceId !== "all" || projectId !== "all";
  const active = entries.find((e) => e.id === activeId) ?? null;

  function clearFilters() {
    setWorkspaceId("all");
    setProjectId("all");
  }

  /* ------------------------------------------------------------------ view  */

  return (
    <>
      <header className="border-b border-ink-800 bg-ink-900 px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="grid size-7 place-items-center rounded-md bg-brand/15 text-sm font-bold text-brand">
            ר
          </span>
          <div>
            <h1 className="text-base leading-tight font-semibold">
              תכנון שבועי
            </h1>
            <p className="text-[11.5px] text-muted-foreground">
              מכללת ריצ&apos;ר · חמישה ימי עבודה, יעד שבועי ביום חמישי
            </p>
          </div>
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

          <p className="ms-auto text-[11px] text-muted-foreground">
            יעד השבוע: יום חמישי{" "}
            <span className="font-mono" dir="ltr">
              {deadlineDate(weekStart)}
            </span>
          </p>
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
            <TabsTrigger value="whatsapp">
              <MessageCircle className="size-3.5 text-healthy" />
              התראות WhatsApp
            </TabsTrigger>
          </TabsList>

          {/* ------------------------------------------------------- board */}
          <TabsContent value="board" className="mt-3 space-y-2">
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
                      : (projectOptions.find((p) => p.id === projectId)?.name ??
                        "כל הפרויקטים")}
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

              {filtersActive && (
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={clearFilters}
                  className="text-[11px] text-muted-foreground"
                >
                  <X className="size-3" />
                  נקה סינון
                </Button>
              )}
              <div className="ms-auto flex items-center gap-1 rounded-lg border border-border p-0.5">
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

            <WeeklyBoard
              entries={scoped}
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
