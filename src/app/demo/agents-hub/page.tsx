"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CircleCheck,
  CircleDashed,
  CircleMinus,
  CirclePause,
  CircleX,
  Clock,
  Headset,
  Languages,
  Play,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { KpiTile } from "@/components/demo/kpi-tile";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import {
  agents as seedAgents,
  dailyVolume,
  funnel,
  threads,
  THREAD_STATUS_LABEL,
  type AgentStatus,
  type ThreadStatus,
} from "./_data/fixtures";
import { NOTES } from "./_data/notes";

/** כל סטטוס נושא צורת אייקון ולא רק צבע — נגישות לעיוורי צבעים. */
const HEALTHY = "border-healthy/30 bg-healthy/10 text-healthy";
const WARN = "border-warn/30 bg-warn/10 text-warn";
const STATUS: Record<ThreadStatus, { Icon: LucideIcon; cls: string }> = {
  "handed-off": { Icon: CircleCheck, cls: HEALTHY },
  "meeting-booked": { Icon: CircleCheck, cls: HEALTHY },
  qualifying: { Icon: CircleDashed, cls: WARN },
  disqualified: {
    Icon: CircleMinus,
    cls: "border-ink-700 bg-ink-800 text-subtle",
  },
  escalated: { Icon: CircleCheck, cls: HEALTHY },
  awaiting: { Icon: Clock, cls: WARN },
  retained: { Icon: CircleCheck, cls: HEALTHY },
  churned: { Icon: CircleX, cls: "border-fault/30 bg-fault/10 text-fault" },
};

/** ink-600 for inactive stages, accent for the live one — the funnel is not
 *  status UI, so the decorative accent is correct here. */
const FUNNEL_COLORS = ["#364050", "#364050", "#364050", "#C9F158"];

export default function AgentsHubDemo() {
  const [statuses, setStatuses] = useState<Record<string, AgentStatus>>(
    Object.fromEntries(seedAgents.map((a) => [a.id, a.status])),
  );
  const [agentId, setAgentId] = useState("setton");
  const [statusFilter, setStatusFilter] = useState("all");
  const [threadId, setThreadId] = useState("t-1");
  const [revealed, setRevealed] = useState<number | null>(null);
  // English notes are on by default: most reviewers of this demo do not read
  // Hebrew, and the transcript is the most persuasive thing in it.
  const [notesOn, setNotesOn] = useState(true);
  const reducedMotion = usePrefersReducedMotion();

  const visibleThreads = useMemo(
    () =>
      threads.filter(
        (t) =>
          t.agentId === agentId &&
          (statusFilter === "all" || t.status === statusFilter),
      ),
    [agentId, statusFilter],
  );

  // Each agent runs a different process, so only offer the statuses that
  // actually occur in its own threads rather than the whole vocabulary.
  const agentStatuses = useMemo(
    () => [
      ...new Set(
        threads.filter((t) => t.agentId === agentId).map((t) => t.status),
      ),
    ],
    [agentId],
  );

  const thread =
    threads.find((t) => t.id === threadId) ?? visibleThreads[0] ?? threads[0];

  // Step-through playback: reveals the transcript one message at a time so the
  // qualification logic can be followed rather than skimmed.
  useEffect(() => {
    if (revealed === null) return;
    // Once every message is revealed, stop advancing and leave the full
    // transcript on screen rather than resetting state from inside the effect.
    if (revealed >= thread.messages.length) return;
    const timer = setTimeout(() => setRevealed((n) => (n ?? 0) + 1), 700);
    return () => clearTimeout(timer);
  }, [revealed, thread.messages.length]);

  const shown =
    revealed === null ? thread.messages : thread.messages.slice(0, revealed);
  const notes = notesOn ? (NOTES[thread.id] ?? {}) : {};

  return (
    <>
      <div className="flex h-14 shrink-0 flex-wrap items-center gap-3 border-b border-ink-800 bg-ink-900 px-6">
        <div className="flex items-baseline gap-3">
          <h1 className="text-sm font-semibold">סוכני WhatsApp</h1>
          {/* Hidden on phones: at narrow widths this LTR run wraps against
              the Hebrew title and splits it mid-phrase. */}
          <p className="hidden font-mono text-xs text-faint sm:block" dir="ltr">
            multi-agent · shared infrastructure
          </p>
        </div>
        {/* מרובע וללא מסגרת — צורת ה-pill המעוגלת שמורה לכפתורים. */}
        <span className="ms-auto rounded-sm bg-ink-800 px-2 py-1 font-mono text-[10px] tracking-[0.14em] text-subtle uppercase">
          נתונים סינתטיים
        </span>
      </div>

      <div className="min-w-0 flex-1 overflow-auto px-6 py-6">
        <Tabs defaultValue="agents">
          <TabsList>
            <TabsTrigger value="agents">סוכנים ושיחות</TabsTrigger>
            <TabsTrigger value="metrics">מדדים</TabsTrigger>
          </TabsList>

          <TabsContent value="agents" className="mt-6 space-y-5">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {seedAgents.map((a) => {
                const status = statuses[a.id];
                const selected = a.id === agentId;
                return (
                  <div
                    key={a.id}
                    className={`rounded-lg border bg-card transition-colors ${
                      selected
                        ? "border-healthy/50 bg-healthy/5"
                        : "border-border hover:border-border/80 hover:bg-card/60"
                    }`}
                  >
                    {/* Selecting the agent and pausing it are separate controls:
                        a button inside a button is invalid HTML. */}
                    <button
                      type="button"
                      onClick={() => {
                        setAgentId(a.id);
                        const first = threads.find((t) => t.agentId === a.id);
                        if (first) setThreadId(first.id);
                        // The previous agent's status filter would hide
                        // everything under the new one.
                        setStatusFilter("all");
                        setRevealed(null);
                      }}
                      className="w-full px-4 pt-3.5 text-right"
                    >
                      <div className="flex items-start gap-2">
                        {status === "active" ? (
                          <CircleCheck
                            aria-hidden
                            className="mt-0.5 size-3.5 shrink-0 text-healthy"
                          />
                        ) : (
                          <CirclePause
                            aria-hidden
                            className="mt-0.5 size-3.5 shrink-0 text-warn"
                          />
                        )}
                        <span className="text-sm leading-tight font-medium text-fg">
                          {a.name}
                        </span>
                        <span
                          className={`ms-auto shrink-0 font-mono text-[10px] ${
                            status === "active" ? "text-healthy" : "text-warn"
                          }`}
                        >
                          {status === "active" ? "פעיל" : "מושהה"}
                        </span>
                      </div>
                      <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                        {a.purpose}
                      </p>
                      <p
                        className="mt-2 font-mono text-[10px] text-muted-foreground"
                        dir="ltr"
                      >
                        {a.waNumber} · {a.model}
                      </p>
                    </button>
                    <div className="mx-4 mt-3 flex items-center justify-between border-t border-border py-2.5">
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {a.today} הודעות היום
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-6 px-2 font-mono text-[10px]"
                        onClick={(e) => {
                          e.stopPropagation();
                          setStatuses((prev) => ({
                            ...prev,
                            [a.id]:
                              prev[a.id] === "active" ? "paused" : "active",
                          }));
                        }}
                      >
                        {status === "active" ? "השהה" : "הפעל"}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
              <div className="space-y-3">
                <Select
                  value={statusFilter}
                  onValueChange={(v) => setStatusFilter(v ?? "all")}
                >
                  <SelectTrigger className="font-mono text-xs">
                    <span data-slot="select-value" className="flex flex-1">
                      {statusFilter === "all"
                        ? "כל השיחות"
                        : THREAD_STATUS_LABEL[statusFilter as ThreadStatus]}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">כל השיחות</SelectItem>
                    {agentStatuses.map((s) => (
                      <SelectItem key={s} value={s}>
                        {THREAD_STATUS_LABEL[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="overflow-hidden rounded-lg border border-border">
                  {visibleThreads.length === 0 && (
                    <p className="px-4 py-8 text-center font-mono text-xs text-muted-foreground">
                      אין שיחות בסטטוס הזה
                    </p>
                  )}
                  {visibleThreads.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setThreadId(t.id);
                        setRevealed(null);
                      }}
                      className={`flex w-full flex-col gap-1.5 border-b border-border px-4 py-3 text-right transition-colors last:border-b-0 ${
                        t.id === thread.id ? "bg-card" : "hover:bg-card/50"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <UserRound className="size-3 text-muted-foreground" />
                        <span className="text-xs font-medium">
                          {t.leadName}
                        </span>
                        <span className="mr-auto font-mono text-[10px] text-muted-foreground">
                          {t.lastAt}
                        </span>
                      </div>
                      <Badge
                        variant="outline"
                        className={`flex w-fit items-center gap-1.5 text-[10px] ${STATUS[t.status].cls}`}
                      >
                        {(() => {
                          const { Icon } = STATUS[t.status];
                          return <Icon aria-hidden className="size-3" />;
                        })()}
                        {THREAD_STATUS_LABEL[t.status]}
                      </Badge>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex min-h-[420px] flex-col overflow-hidden rounded-lg border border-border bg-card/30">
                <div className="flex items-center gap-3 border-b border-border px-4 py-3">
                  <div>
                    <p className="text-sm font-medium">{thread.leadName}</p>
                    <p
                      className="font-mono text-[10px] text-muted-foreground"
                      dir="ltr"
                    >
                      {thread.waNumber}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    aria-pressed={notesOn}
                    onClick={() => setNotesOn((v) => !v)}
                    className={`mr-auto h-7 gap-1.5 px-2.5 font-mono text-[10px] ${
                      notesOn ? "border-brand/40 text-brand" : ""
                    }`}
                    dir="ltr"
                  >
                    <Languages className="size-3" />
                    English notes
                  </Button>
                  {/* Timed playback is motion for its own sake, so it is not
                      offered at all when reduced motion is requested — the
                      full transcript is already on screen. */}
                  {!reducedMotion && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 gap-1.5 px-2.5 font-mono text-[10px]"
                      onClick={() => setRevealed(0)}
                    >
                      <Play className="size-3" />
                      הצג שלב-שלב
                    </Button>
                  )}
                </div>

                <div className="flex-1 space-y-3 overflow-auto p-4">
                  {shown.map((m, i) =>
                    m.from === "system" ? (
                      /* רגע ההעברה לאדם — שורת מפריד ברוחב מלא, לא בועה. */
                      <div key={i} className="py-1">
                        <div className="flex items-center gap-3">
                          <span className="h-px flex-1 bg-ink-800" />
                          <span className="flex items-center gap-2 rounded-full border border-warn/30 bg-warn/10 px-3 py-1 font-mono text-[10px] text-warn">
                            <Headset aria-hidden className="size-3" />
                            {m.text}
                          </span>
                          <span className="h-px flex-1 bg-ink-800" />
                        </div>
                        {notes[i] && (
                          <Note
                            text={notes[i]}
                            className="mt-1.5 justify-center"
                          />
                        )}
                      </div>
                    ) : (
                      <div
                        key={i}
                        className={`flex flex-col ${m.from === "agent" ? "items-start" : "items-end"}`}
                      >
                        <div
                          className={`max-w-[78%] rounded-lg px-3 py-2 text-[13px] leading-relaxed text-fg ${
                            m.from === "agent"
                              ? "bg-ink-800"
                              : "border border-ink-700 bg-ink-900"
                          }`}
                        >
                          {m.text}
                          <span
                            className="mt-1 block font-mono text-[9px] text-faint"
                            dir="ltr"
                          >
                            {m.at}
                          </span>
                        </div>
                        {notes[i] && (
                          <Note
                            text={notes[i]}
                            muted={m.from !== "agent"}
                            className="mt-1.5 max-w-[78%]"
                          />
                        )}
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="metrics" className="mt-6 space-y-5">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <KpiTile
                label="זמן תגובה ראשונה (חציון)"
                value="41s"
                delta="−6s"
                direction="down"
                tone="good"
                series={[58, 56, 52, 50, 47, 44, 41]}
                caption="מול שבוע שעבר"
              />
              <KpiTile
                label="שיחות שהסתיימו בלי נציג"
                value="68%"
                delta="+3.1 pt"
                direction="up"
                tone="good"
                series={[61, 62, 64, 63, 65, 65, 68]}
                caption="מול שבוע שעבר"
              />
              <KpiTile
                label="העברה לנציג"
                value="17.6%"
                delta="±0.1 pt"
                direction="flat"
                tone="flat"
                series={[17.9, 17.4, 17.8, 17.5, 17.7, 17.5, 17.6]}
                caption="יציב"
              />
              <KpiTile
                label="מפגישה לעסקה"
                value="29.4%"
                delta="−1.5 pt"
                direction="down"
                tone="bad"
                series={[31.8, 32.4, 31.2, 30.9, 31.1, 30.2, 29.4]}
                caption="מול שבוע שעבר"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              {funnel.map((f, i) => (
                <div
                  key={f.stage}
                  className="rounded-lg border border-border bg-card px-4 py-3.5"
                >
                  <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                    {f.stage}
                  </p>
                  <p
                    className="mt-2 font-mono text-2xl"
                    style={{ color: FUNNEL_COLORS[i] }}
                  >
                    {f.value.toLocaleString()}
                  </p>
                  {i > 0 && (
                    <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                      {((f.value / funnel[i - 1].value) * 100).toFixed(1)}%
                      מהשלב הקודם
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-border bg-card p-5">
              <h2 className="text-sm font-medium">משפך — 11 שבועות ראשונים</h2>
              <div className="mt-5 h-56" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={funnel} layout="vertical">
                    <CartesianGrid stroke="#1e2b34" horizontal={false} />
                    <XAxis
                      type="number"
                      stroke="#8398a4"
                      tick={{ fontSize: 10, fontFamily: "monospace" }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="stage"
                      stroke="#8398a4"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      width={92}
                    />
                    <ChartTooltip
                      contentStyle={{
                        background: "#111a20",
                        border: "1px solid #1e2b34",
                        borderRadius: 6,
                        fontSize: 11,
                      }}
                    />
                    <Bar dataKey="value" radius={[0, 3, 3, 0]}>
                      {funnel.map((_, i) => (
                        <Cell key={i} fill={FUNNEL_COLORS[i]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-5">
              <h2 className="text-sm font-medium">נפח הודעות לפי שעה</h2>
              <div className="mt-5 h-44" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyVolume}>
                    <CartesianGrid stroke="#1e2b34" vertical={false} />
                    <XAxis
                      dataKey="hour"
                      stroke="#8398a4"
                      tick={{ fontSize: 10, fontFamily: "monospace" }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#8398a4"
                      tick={{ fontSize: 10, fontFamily: "monospace" }}
                      tickLine={false}
                      axisLine={false}
                      width={30}
                    />
                    <ChartTooltip
                      contentStyle={{
                        background: "#111a20",
                        border: "1px solid #1e2b34",
                        borderRadius: 6,
                        fontFamily: "monospace",
                        fontSize: 11,
                      }}
                    />
                    <Bar
                      dataKey="messages"
                      fill="#3fd6a8"
                      radius={[3, 3, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}

/** One English annotation line under a Hebrew message. Left-to-right and
 *  Latin on purpose: it is commentary for the reviewer, not part of the
 *  conversation, and it must never read as if the lead saw it. */
function Note({
  text,
  muted = false,
  className = "",
}: {
  text: string;
  muted?: boolean;
  className?: string;
}) {
  return (
    <p
      dir="ltr"
      lang="en"
      data-note
      className={`flex items-start gap-1.5 font-mono text-[10.5px] leading-snug ${
        muted ? "text-faint" : "text-brand"
      } ${className}`}
    >
      <span
        aria-hidden
        className={`mt-[5px] size-1 shrink-0 rounded-full ${muted ? "bg-faint" : "bg-brand"}`}
      />
      {text}
    </p>
  );
}
