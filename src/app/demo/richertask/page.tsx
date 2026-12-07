"use client";

import {
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import {
  CalendarDays,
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
import { isDemoMessage, type DemoMessage } from "@/lib/demo-guide";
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

/** Tell the guide in the case study's frame, if there is one. */
/** The real app's segmented switch: the active option fills with the accent. */
const SEGMENT =
  "px-3 data-active:bg-primary data-active:text-primary-foreground data-active:shadow-none";

function tellFrame(message: DemoMessage) {
  if (window.parent === window) return;
  window.parent.postMessage(message, window.location.origin);
}

const noSubscribe = () => () => {};

/** Inside the case study's frame the guide explains the demo, so the demo's
 *  own hint is only needed when it is opened on its own. */
function useEmbedded(): boolean {
  return useSyncExternalStore(
    noSubscribe,
    () => window.self !== window.top,
    () => true,
  );
}

function reducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
  /** The task the guide is pointing at, just before it ticks it. */
  const [spotlightId, setSpotlightId] = useState<string | null>(null);
  const [waSpotlight, setWaSpotlight] = useState(false);
  const [waReplay, setWaReplay] = useState(0);
  const embedded = useEmbedded();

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
    if (to.length > 0) tellFrame({ type: "demo:done", step: "whatsapp-send" });
  }

  const closeToast = useCallback(() => setToast(null), []);

  function goTab(next: string) {
    setTab(next);
    setToast(null);
    if (next === "whatsapp")
      tellFrame({ type: "demo:done", step: "whatsapp-settings" });
  }

  function openWhatsApp(projectId: string) {
    setWaProject(projectId);
    goTab("whatsapp");
  }

  /* ----------------------------------------------------- guide steps  */

  /** Point at a task that will notify someone, then tick it. */
  function showSend() {
    const target = entries
      .filter(
        (e) =>
          e.weekStart === CURRENT_WEEK &&
          e.status !== "completed" &&
          e.status !== "carried_over" &&
          notify[e.projectId]?.events.done &&
          notify[e.projectId].recipients.length > 0,
      )
      .sort((a, b) => a.day - b.day)[0];
    goTab("board");
    clearFilters();
    setWeekStart(CURRENT_WEEK);
    setGrouping("day");
    if (!target) return;
    setSpotlightId(target.id);
    setTimeout(() => {
      // Not scrollIntoView: inside the portfolio's iframe it would also
      // scroll the page around the frame. window.scrollTo stays in here.
      const row = document.querySelector(
        `[data-entry-id="${CSS.escape(target.id)}"]`,
      );
      if (!row) return;
      const box = row.getBoundingClientRect();
      window.scrollTo({
        top: window.scrollY + box.top - (window.innerHeight - box.height) / 2,
        behavior: reducedMotion() ? "auto" : "smooth",
      });
    }, 60);
    setTimeout(() => toggle(target.id), 1000);
    setTimeout(() => setSpotlightId(null), 2600);
  }

  function showSettings() {
    goTab("whatsapp");
    window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
    setWaReplay((n) => n + 1);
    setWaSpotlight(true);
    setTimeout(() => setWaSpotlight(false), 2400);
  }

  const onGuideStep = useEffectEvent((step: string) => {
    if (step === "whatsapp-send") showSend();
    else if (step === "whatsapp-settings") showSettings();
  });

  useEffect(() => {
    function onMessage(e: MessageEvent) {
      if (e.origin !== window.location.origin || e.source !== window.parent)
        return;
      if (isDemoMessage(e.data) && e.data.type === "demo:run")
        onGuideStep(e.data.step);
    }
    window.addEventListener("message", onMessage);
    tellFrame({ type: "demo:ready" });
    return () => window.removeEventListener("message", onMessage);
  }, []);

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

  const stats: { label: string; value: string; hint: string; tone?: string }[] =
    [
      {
        label: "סה״כ משימות",
        value: String(counted.length),
        hint: `${scoped.length} רשומות`,
      },
      {
        label: "הושלמו",
        value: String(doneCount),
        tone: "text-healthy",
        hint: `${rate}% מהשבוע`,
      },
      {
        label: "בתהליך",
        value: String(progressCount),
        tone: "text-warn",
        hint: `${overdueCount} עברו את היעד`,
      },
      {
        label: "לא הושלמו",
        value: String(missedCount),
        tone: "text-fault",
        hint: `${arrived.length} הועברו לכאן`,
      },
      {
        label: "אחוז השלמה",
        value: `${rate}%`,
        tone: "text-brand",
        hint: rateVerdict(rate),
      },
    ];

  return (
    <>
      <header className="border-b border-border bg-card px-5 py-3">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <div className="flex items-center gap-2.5">
            <CalendarDays
              aria-hidden
              className="size-7 shrink-0 text-brand"
              strokeWidth={1.75}
            />
            <div>
              <h1 className="text-[20px] leading-tight font-bold">
                תכנון שבועי
              </h1>
              <p className="text-[11.5px] text-muted-foreground">
                מכללת ריצ&apos;ר · יעד שבועי ביום חמישי{" "}
                <span className="tabular-nums" dir="ltr">
                  {deadlineDate(weekStart)}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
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
              <span className="flex items-center gap-1.5 rounded-[10px] border border-border bg-card px-2.5 py-1 text-[13px] font-medium tabular-nums">
                <CalendarDays
                  aria-hidden
                  className="size-3.5 text-muted-foreground"
                />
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
                  ? "border-transparent bg-brand font-medium text-white"
                  : "border-border text-muted-foreground",
              )}
            >
              {week?.relative}
            </Badge>
          </div>

          <span
            className="ms-auto tabular-nums text-[10.5px] text-faint"
            dir="ltr"
          >
            {TODAY_LABEL}
          </span>
          {/* מרובע וללא מסגרת — צורת ה-pill המעוגלת שמורה לכפתורים. */}
          <span className="rounded-sm bg-ink-800 px-2 py-1 text-[11px] font-medium text-subtle">
            נתונים סינתטיים
          </span>
        </div>
      </header>

      <div className="min-w-0 flex-1 overflow-auto px-5 py-3">
        {/* ---------------------------------------------- KPIs, one strip */}
        <dl className="grid grid-cols-5 divide-x divide-border rounded-lg border border-border bg-card">
          {stats.map((stat) => (
            <div key={stat.label} className="min-w-0 px-3 py-2">
              <dt className="truncate text-[10.5px] text-muted-foreground">
                {stat.label}
              </dt>
              <dd className="mt-1 flex items-baseline gap-2">
                <span
                  className={cn(
                    "text-[22px] leading-none font-bold tabular-nums",
                    stat.tone,
                  )}
                >
                  {stat.value}
                </span>
                <span className="truncate text-[10.5px] text-muted-foreground">
                  {stat.hint}
                </span>
              </dd>
            </div>
          ))}
        </dl>

        <Tabs
          value={tab}
          onValueChange={(v) => goTab(String(v))}
          className="mt-3"
        >
          <div className="flex flex-wrap items-center gap-2">
            <TabsList>
              <TabsTrigger value="board" className={SEGMENT}>
                לוח שבועי
              </TabsTrigger>
              <TabsTrigger value="whatsapp" className={SEGMENT}>
                <MessageCircle className="size-3.5 text-healthy in-data-active:text-current" />
                התראות WhatsApp
              </TabsTrigger>
            </TabsList>

            {tab === "board" && (
              <div className="ms-auto flex flex-wrap items-center gap-2">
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
                <div className="flex items-center gap-1 rounded-lg border border-border p-0.5">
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
            )}
          </div>

          {/* ------------------------------------------------------- board */}
          <TabsContent value="board" className="mt-3 space-y-2">
            {!embedded && (
              <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 rounded-[10px] border border-brand/25 bg-brand/6 px-3 py-2 text-[12.5px] text-subtle">
                <MessageCircle className="size-3.5 shrink-0 text-healthy" />
                <span>
                  סמנו משימה כהושלמה, והודעת WhatsApp יוצאת לנמעני הפרויקט.
                </span>
                <button
                  type="button"
                  onClick={() => goTab("whatsapp")}
                  className="font-medium text-brand underline decoration-brand/40 underline-offset-4 transition-colors hover:decoration-brand"
                >
                  מי מקבל מה
                </button>
              </p>
            )}

            <WeeklyBoard
              entries={scoped}
              spotlightId={spotlightId}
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
              spotlight={waSpotlight}
              replay={waReplay}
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
