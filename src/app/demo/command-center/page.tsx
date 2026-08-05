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
import { AlertTriangle, Search, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
  type Automation,
  type Health,
} from "./_data/fixtures";

const HEALTH_STYLE: Record<Health, string> = {
  healthy: "border-healthy/30 bg-healthy/10 text-healthy",
  warning: "border-warn/30 bg-warn/10 text-warn",
  failing: "border-fault/30 bg-fault/10 text-fault",
};

function Kpi({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "healthy" | "warn" | "fault";
}) {
  const toneClass =
    tone === "warn"
      ? "text-warn"
      : tone === "fault"
        ? "text-fault"
        : tone === "healthy"
          ? "text-healthy"
          : "text-foreground";
  return (
    <div className="rounded-lg border border-border bg-card px-4 py-3.5">
      <p className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
        {label}
      </p>
      <p className={`mt-2 font-mono text-2xl ${toneClass}`}>{value}</p>
      {hint && (
        <p className="mt-1 font-mono text-[11px] text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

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

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 border-b border-border px-6 py-4">
        <div>
          <h1 className="text-base font-medium tracking-tight">
            Automation health
          </h1>
          <p className="font-mono text-xs text-muted-foreground">
            Richer LTD · production
          </p>
        </div>
        <span className="ml-auto flex items-center gap-2 rounded-full border border-fault/30 bg-fault/10 px-3 py-1 font-mono text-[11px] text-fault">
          <AlertTriangle className="size-3" />
          {estate.failing} failing
        </span>
      </div>

      <div className="min-w-0 flex-1 overflow-auto px-6 py-6">
        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="automations">Automations</TabsTrigger>
            <TabsTrigger value="dependencies">Dependencies</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6 space-y-6">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Kpi
                label="Monitored"
                value={String(estate.total)}
                hint={`${estate.dependencies} inferred dependencies`}
              />
              <Kpi
                label="Healthy"
                value={String(estate.healthy)}
                tone="healthy"
                hint={`${Math.round((estate.healthy / estate.total) * 100)}% of estate`}
              />
              <Kpi
                label="Needs attention"
                value={String(estate.warning + estate.failing)}
                tone="warn"
                hint={`${estate.failing} failing, ${estate.warning} warning`}
              />
              <Kpi
                label="Ops consumed"
                value={`${(estate.opsConsumed / 1000).toFixed(0)}k`}
                tone="fault"
                hint={`${overspend.toFixed(1)}× the plan allowance`}
              />
            </div>

            <div className="rounded-lg border border-border bg-card p-5">
              <div className="flex items-center gap-2">
                <TrendingUp className="size-4 text-muted-foreground" />
                <h2 className="text-sm font-medium">Error rate, last 14 days</h2>
                <span className="ml-auto font-mono text-xs text-fault">
                  spike from Questionnaire intake, Aug 4
                </span>
              </div>
              <div className="mt-5 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="errFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ff6b5b" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#ff6b5b" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#1e2b34" vertical={false} />
                    <XAxis
                      dataKey="day"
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
                      width={34}
                      unit="%"
                    />
                    <ChartTooltip
                      contentStyle={{
                        background: "#111a20",
                        border: "1px solid #1e2b34",
                        borderRadius: 6,
                        fontFamily: "monospace",
                        fontSize: 11,
                      }}
                      labelStyle={{ color: "#e6eff4" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="rate"
                      name="error rate"
                      stroke="#ff6b5b"
                      strokeWidth={1.8}
                      fill="url(#errFill)"
                      unit="%"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="automations" className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative min-w-56 flex-1">
                <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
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
                  <span data-slot="select-value" className="flex flex-1 capitalize">
                    {health === "all" ? "All health" : health}
                  </span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All health</SelectItem>
                  <SelectItem value="healthy">Healthy</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="failing">Failing</SelectItem>
                </SelectContent>
              </Select>
              <span className="font-mono text-xs text-muted-foreground">
                {rows.length} of {automations.length}
              </span>
            </div>

            <div className="overflow-hidden rounded-lg border border-border">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="font-mono text-[10px] tracking-wider uppercase">
                      Automation
                    </TableHead>
                    <TableHead className="font-mono text-[10px] tracking-wider uppercase">
                      Platform
                    </TableHead>
                    <TableHead className="font-mono text-[10px] tracking-wider uppercase">
                      Health
                    </TableHead>
                    <TableHead className="text-right font-mono text-[10px] tracking-wider uppercase">
                      Ops / 30d
                    </TableHead>
                    <TableHead className="text-right font-mono text-[10px] tracking-wider uppercase">
                      Err / 24h
                    </TableHead>
                    <TableHead className="text-right font-mono text-[10px] tracking-wider uppercase">
                      Last run
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((a) => (
                    <TableRow
                      key={a.id}
                      onClick={() => setActive(a)}
                      className="cursor-pointer"
                    >
                      <TableCell>
                        <span className="text-xs font-medium">{a.name}</span>
                        <span className="ml-2 font-mono text-[10px] text-muted-foreground">
                          {a.id}
                        </span>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {a.platform}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`font-mono text-[10px] ${HEALTH_STYLE[a.health]}`}
                        >
                          {a.health}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs">
                        {a.ops.toLocaleString()}
                      </TableCell>
                      <TableCell
                        className={`text-right font-mono text-xs ${a.errors24h > 0 ? "text-fault" : "text-muted-foreground"}`}
                      >
                        {a.errors24h}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-muted-foreground">
                        {a.lastRun}
                      </TableCell>
                    </TableRow>
                  ))}
                  {rows.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-10 text-center font-mono text-xs text-muted-foreground"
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
            <p className="max-w-2xl font-mono text-xs leading-relaxed text-muted-foreground">
              No platform declares these relationships. Each edge is inferred
              from what an automation reads and writes, so selecting a node shows
              the chain that fails with it — and every edge records how it was
              derived.
            </p>
            <DependencyMap />
          </TabsContent>
        </Tabs>
      </div>

      <Sheet open={active !== null} onOpenChange={(open) => !open && setActive(null)}>
        <SheetContent className="w-full sm:max-w-md">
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
                  ["Health", active.health],
                  ["Owner", active.owner],
                  ["Ops, last 30 days", active.ops.toLocaleString()],
                  ["Errors, last 24 hours", String(active.errors24h)],
                  ["Last run", active.lastRun],
                  ["Depends on", `${active.dependsOn} automations`],
                  ["Feeds", `${active.feeds} automations`],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="flex items-baseline justify-between gap-4 border-b border-border py-2.5"
                  >
                    <span className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
                      {k}
                    </span>
                    <span className="font-mono text-xs">{v}</span>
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
