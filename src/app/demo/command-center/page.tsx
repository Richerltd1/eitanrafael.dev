"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Search, TrendingUp } from "lucide-react";
import { HealthIcon } from "@/components/demo/health-icon";
import { KpiTile, Sparkline } from "@/components/demo/kpi-tile";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DependencyMap } from "./_components/dependency-map";
import {
  automations,
  errorSeries,
  estate,
  last7,
  operations,
  prev7,
  successRateDeltaPp,
  successSeries,
  worstOffenders,
  type Automation,
  type Health,
} from "./_data/fixtures";

/** Every state carries an icon shape as well as a colour (see HealthIcon). */
const HEALTH: Record<Health, { label: string; bar: string }> = {
  healthy: { label: "healthy", bar: "bg-healthy" },
  warning: { label: "degraded", bar: "bg-warn" },
  failing: { label: "failing", bar: "bg-fault" },
};

/** Signed number with a true minus sign, for deltas. */
function signed(n: number, digits: number) {
  return `${n < 0 ? "\u2212" : "+"}${Math.abs(n).toFixed(digits)}`;
}

const HEALTH_FILTERS: { key: Health; count: number }[] = [
  { key: "healthy", count: estate.healthy },
  { key: "warning", count: estate.warning },
  { key: "failing", count: estate.failing },
];

export default function CommandCenterDemo() {
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState("all");
  const [health, setHealth] = useState("all");
  const [active, setActive] = useState<Automation | null>(null);

  const rows = useMemo(
    () =>
      automations.filter((a) => {
        const matchesQuery =
          query.trim() === "" ||
          a.name.toLowerCase().includes(query.toLowerCase()) ||
          a.id.toLowerCase().includes(query.toLowerCase());
        const matchesPlatform = platform === "all" || a.platform === platform;
        const matchesHealth = health === "all" || a.health === health;
        return matchesQuery && matchesPlatform && matchesHealth;
      }),
    [query, platform, health],
  );

  const chartData = errorSeries.map((d) => ({
    ...d,
    rate: Number(((d.errors / d.runs) * 100).toFixed(3)),
  }));

  const overspend = estate.opsConsumed / estate.opsPlan;
  const planShare = 100 / overspend;

  return (
    <>
      {/* Top bar. The synthetic-data badge lives here permanently — hard
          constraint, never hidden behind a menu. */}
      <div className="flex min-h-14 shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-ink-800 bg-ink-900 px-6 py-2.5">
        <div className="flex items-baseline gap-3">
          <h1 className="text-sm font-semibold tracking-tight">
            Automation health
          </h1>
          <p className="font-mono text-xs text-faint">
            Richer LTD · production
          </p>
        </div>

        {/* Health counters double as filters. */}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {HEALTH_FILTERS.map(({ key, count }) => {
            const meta = HEALTH[key];
            const on = health === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                onClick={() => setHealth(on ? "all" : key)}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] whitespace-nowrap transition-colors ${
                  on
                    ? "border-brand bg-ink-800 text-fg"
                    : "border-ink-700 text-subtle hover:border-ink-600 hover:text-fg"
                }`}
              >
                <HealthIcon health={key} />
                {count} {meta.label}
              </button>
            );
          })}
          {/* Squared and borderless: on this site a bordered rounded-full pill
              is a *button*, so the badge had to stop wearing that shape. Mono,
              10px, uppercase and always-visible per the spec. */}
          <span className="rounded-sm bg-ink-800 px-2 py-1 font-mono text-[10px] tracking-[0.14em] text-subtle whitespace-nowrap uppercase">
            Synthetic data
          </span>
        </div>
      </div>

      <div className="min-w-0 flex-1 overflow-auto px-6 py-6">
        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="automations">Automations</TabsTrigger>
            <TabsTrigger value="dependencies">Dependencies</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <KpiTile
                label="Success rate, last 7 days"
                value={`${last7.successPct.toFixed(2)}%`}
                delta={`${signed(successRateDeltaPp, 2)} pt`}
                direction="down"
                tone="bad"
                series={successSeries}
                caption={`vs ${prev7.successPct.toFixed(2)}%`}
              />
              <KpiTile
                label="Hours reclaimed per week"
                value={`${operations.hoursReclaimedPerWeek}h`}
                delta={`${signed(operations.hoursReclaimedDeltaPct, 1)}%`}
                direction="up"
                tone="good"
                series={operations.weekly.hoursReclaimed}
                caption="vs last week"
              />
              <KpiTile
                label="Mean time to detect a failure"
                value={`${operations.meanTimeToDetectMinutes}m`}
                delta={`${signed(
                  (operations.meanTimeToDetectMinutes /
                    operations.meanTimeToDetectBeforeMinutes -
                    1) *
                    100,
                  1,
                )}%`}
                direction="down"
                tone="good"
                series={operations.weekly.meanTimeToDetect}
                caption={`from ${operations.meanTimeToDetectBeforeMinutes}m at launch`}
              />
              <KpiTile
                label="Mean time to resolve"
                value={`${operations.meanTimeToResolveMinutes}m`}
                delta={`${signed(operations.meanTimeToResolveDeltaPct, 1)}%`}
                direction="up"
                tone="bad"
                series={operations.weekly.meanTimeToResolve}
                caption="vs last week"
                note="The easy failures are gone; the ones left take longer."
              />
            </div>

            <div className="grid gap-3 lg:grid-cols-2">
              <div className="rounded-lg border border-border bg-card px-4 py-3.5">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[11px] text-muted-foreground">
                    Monitored automations
                  </p>
                  <p className="font-mono text-[11px] text-faint">
                    {estate.dependencies} inferred dependencies
                  </p>
                </div>
                <p className="mt-3 font-mono text-2xl leading-none tabular-nums">
                  {estate.total}
                </p>
                <div
                  aria-hidden
                  className="mt-4 flex h-1.5 gap-0.5 overflow-hidden rounded-full"
                >
                  {HEALTH_FILTERS.map(({ key, count }) => (
                    <div
                      key={key}
                      className={HEALTH[key].bar}
                      style={{ width: `${(count / estate.total) * 100}%` }}
                    />
                  ))}
                </div>
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-subtle">
                  {HEALTH_FILTERS.map(({ key, count }) => (
                    <li key={key} className="flex items-center gap-1.5">
                      <HealthIcon health={key} className="size-3" />
                      {count} {HEALTH[key].label}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-border bg-card px-4 py-3.5">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[11px] text-muted-foreground">
                    Make operations this month
                  </p>
                  <p className="flex items-center gap-1.5 font-mono text-[11px] text-fault">
                    <TrendingUp aria-hidden className="size-3.5" />
                    {overspend.toFixed(1)}× the plan
                  </p>
                </div>
                <div className="mt-3 flex items-end justify-between gap-3">
                  <p className="font-mono text-2xl leading-none tabular-nums">
                    {(estate.opsConsumed / 1_000_000).toFixed(2)}M
                  </p>
                  <Sparkline
                    series={operations.weekly.opsMillions}
                    tone="bad"
                  />
                </div>
                <div aria-hidden className="relative mt-4 h-1.5">
                  <div
                    className="absolute inset-y-0 left-0 rounded-l-full bg-ink-600"
                    style={{ width: `${planShare}%` }}
                  />
                  <div
                    className="absolute inset-y-0 right-0 rounded-r-full bg-fault"
                    style={{ left: `calc(${planShare}% + 2px)` }}
                  />
                </div>
                <div className="relative mt-2 h-4 font-mono text-[10px] text-faint">
                  <span className="absolute left-0">0</span>
                  <span
                    className="absolute -translate-x-1/2 text-subtle"
                    style={{ left: `${planShare}%` }}
                  >
                    plan {(estate.opsPlan / 1_000_000).toFixed(0)}M
                  </span>
                  <span className="absolute right-0">
                    {(estate.opsConsumed / 1_000_000).toFixed(2)}M
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-ink-800 bg-ink-900 p-5">
              <div className="flex flex-wrap items-baseline gap-2">
                <h2 className="text-sm font-medium">
                  Error rate, last 14 days
                </h2>
                <span className="ml-auto flex items-center gap-1.5 font-mono text-xs text-fault">
                  <HealthIcon health="failing" />
                  Spike from Questionnaire intake, Aug 4
                </span>
              </div>
              <div className="mt-5 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="errFill" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="0%"
                          stopColor="#FF6F5E"
                          stopOpacity={0.35}
                        />
                        <stop
                          offset="100%"
                          stopColor="#FF6F5E"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#171C24" vertical={false} />
                    <XAxis
                      dataKey="day"
                      minTickGap={18}
                      stroke="#737A86"
                      tick={{ fontSize: 10, fontFamily: "monospace" }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#737A86"
                      tick={{ fontSize: 10, fontFamily: "monospace" }}
                      tickLine={false}
                      axisLine={false}
                      width={34}
                      unit="%"
                    />
                    <ChartTooltip
                      contentStyle={{
                        background: "#171C24",
                        border: "1px solid #232A34",
                        borderRadius: 8,
                        fontFamily: "monospace",
                        fontSize: 11,
                      }}
                      labelStyle={{ color: "#E8EAEE" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="rate"
                      name="error rate"
                      stroke="#FF6F5E"
                      strokeWidth={1.8}
                      fill="url(#errFill)"
                      unit="%"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border border-ink-800 bg-ink-900 p-5">
              <h2 className="text-sm font-medium">
                Worst offenders, last 24 hours
              </h2>
              <ul className="mt-4 space-y-2.5">
                {worstOffenders.map((a) => (
                  <li
                    key={a.id}
                    className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[auto_minmax(0,14rem)_minmax(0,1fr)_auto]"
                  >
                    <HealthIcon health={a.health} />
                    <span className="flex min-w-0 items-baseline gap-2">
                      <span className="truncate text-xs">{a.name}</span>
                      <span className="shrink-0 font-mono text-[10px] text-faint">
                        {a.platform}
                      </span>
                    </span>
                    <span
                      aria-hidden
                      className="col-span-3 col-start-1 h-1 rounded-full bg-ink-800 sm:col-span-1 sm:col-start-auto"
                    >
                      <span
                        className="block h-full rounded-full bg-fault/70"
                        style={{
                          width: `${(a.errors24h / worstOffenders[0].errors24h) * 100}%`,
                        }}
                      />
                    </span>
                    <span className="col-start-3 row-start-1 text-right font-mono text-xs text-fault tabular-nums sm:col-start-auto sm:row-start-auto">
                      {a.errors24h}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </TabsContent>

          <TabsContent value="automations" className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative min-w-56 flex-1">
                <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-faint" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name or id"
                  className="pl-9 font-mono text-xs"
                />
              </div>
              <Select
                value={platform}
                onValueChange={(v) => setPlatform(v ?? "all")}
              >
                <SelectTrigger className="w-40 font-mono text-xs">
                  <span data-slot="select-value" className="flex flex-1">
                    {platform === "all" ? "All platforms" : platform}
                  </span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All platforms</SelectItem>
                  <SelectItem value="Make.com">Make.com</SelectItem>
                  <SelectItem value="n8n">n8n</SelectItem>
                  <SelectItem value="Fireberry">Fireberry</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={health}
                onValueChange={(v) => setHealth(v ?? "all")}
              >
                <SelectTrigger className="w-36 font-mono text-xs">
                  <span
                    data-slot="select-value"
                    className="flex flex-1 capitalize"
                  >
                    {health === "all"
                      ? "All health"
                      : HEALTH[health as Health].label}
                  </span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All health</SelectItem>
                  <SelectItem value="healthy">Healthy</SelectItem>
                  <SelectItem value="warning">Degraded</SelectItem>
                  <SelectItem value="failing">Failing</SelectItem>
                </SelectContent>
              </Select>
              <span className="font-mono text-xs text-faint">
                {rows.length} of {automations.length}
              </span>
            </div>

            <div className="overflow-hidden rounded-xl border border-ink-800">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    {["Automation", "Platform", "Health"].map((h) => (
                      <TableHead
                        key={h}
                        className="font-mono text-[10px] tracking-wider text-faint uppercase"
                      >
                        {h}
                      </TableHead>
                    ))}
                    {["Ops / 30d", "Err / 24h", "Last run"].map((h) => (
                      <TableHead
                        key={h}
                        className="text-right font-mono text-[10px] tracking-wider text-faint uppercase"
                      >
                        {h}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((a) => {
                    const meta = HEALTH[a.health];
                    return (
                      <TableRow
                        key={a.id}
                        tabIndex={0}
                        role="button"
                        aria-label={`${a.name}, ${meta.label}`}
                        onClick={() => setActive(a)}
                        onKeyDown={(e) => {
                          // Keyboard parity: Enter opens the same panel a
                          // click does.
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setActive(a);
                          }
                        }}
                        className="cursor-pointer"
                      >
                        <TableCell>
                          <span className="text-xs font-medium">{a.name}</span>
                          <span className="ml-2 font-mono text-[10px] text-faint">
                            {a.id}
                          </span>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-subtle">
                          {a.platform}
                        </TableCell>
                        <TableCell>
                          <span className="flex items-center gap-1.5 font-mono text-[11px]">
                            <HealthIcon health={a.health} />
                            <span className="text-subtle">{meta.label}</span>
                          </span>
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs text-fg">
                          {a.ops.toLocaleString()}
                        </TableCell>
                        <TableCell
                          className={`text-right font-mono text-xs ${a.errors24h > 0 ? "text-fault" : "text-faint"}`}
                        >
                          {a.errors24h}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs text-faint">
                          {a.lastRun}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {rows.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-10 text-center font-mono text-xs text-faint"
                      >
                        No automation matches those filters.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="dependencies" className="mt-6 space-y-3">
            <p className="max-w-2xl font-mono text-xs leading-relaxed text-faint">
              No platform declares these relationships. Each edge is inferred
              from what an automation reads and writes, so selecting a node
              shows the chain that fails with it. Inference can be wrong, so
              every edge carries its evidence and can be marked incorrect,
              which removes it from every impact chain above it.
            </p>
            <DependencyMap />
          </TabsContent>
        </Tabs>
      </div>

      <Sheet
        open={active !== null}
        onOpenChange={(open) => !open && setActive(null)}
      >
        <SheetContent className="w-full sm:max-w-[360px]">
          {active && (
            <>
              <SheetHeader>
                <SheetTitle className="text-base">{active.name}</SheetTitle>
                <SheetDescription className="font-mono text-xs">
                  {active.platform} · {active.id}
                </SheetDescription>
              </SheetHeader>
              <div className="space-y-px px-4">
                {[
                  ["Health", HEALTH[active.health].label],
                  ["Owner", active.owner],
                  ["Ops, last 30 days", active.ops.toLocaleString()],
                  ["Errors, last 24 hours", String(active.errors24h)],
                  ["Last run", active.lastRun],
                  ["Depends on", `${active.dependsOn} automations`],
                  ["Feeds", `${active.feeds} automations`],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="flex items-baseline justify-between gap-4 border-b border-ink-800 py-2.5"
                  >
                    <span className="font-mono text-[11px] tracking-wide text-faint uppercase">
                      {k}
                    </span>
                    <span className="font-mono text-xs text-fg">{v}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
