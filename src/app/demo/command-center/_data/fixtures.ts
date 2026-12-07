// Synthetic data. Invented for this demo — nothing here comes from a real
// Richer LTD automation, account or record.

export type Platform = "Make.com" | "n8n" | "Fireberry";
export type Health = "healthy" | "warning" | "failing";

export type Automation = {
  id: string;
  name: string;
  platform: Platform;
  health: Health;
  /** Operations consumed in the last 30 days. */
  ops: number;
  lastRun: string;
  errors24h: number;
  owner: string;
  dependsOn: number;
  feeds: number;
};

export const automations: Automation[] = [
  {
    id: "3155605",
    name: "Lead Router — inbound funnel",
    platform: "Make.com",
    health: "healthy",
    ops: 184320,
    lastRun: "2 min ago",
    errors24h: 0,
    owner: "Growth",
    dependsOn: 3,
    feeds: 7,
  },
  {
    id: "3901466",
    name: "Message Dispatcher",
    platform: "Make.com",
    health: "warning",
    ops: 421880,
    lastRun: "1 min ago",
    errors24h: 34,
    owner: "Growth",
    dependsOn: 2,
    feeds: 4,
  },
  {
    id: "6641699",
    name: "Bot conversation → lead card",
    platform: "Make.com",
    health: "healthy",
    ops: 12440,
    lastRun: "9 min ago",
    errors24h: 0,
    owner: "Sales ops",
    dependsOn: 1,
    feeds: 1,
  },
  {
    id: "5299550",
    name: "Questionnaire intake",
    platform: "Make.com",
    health: "failing",
    ops: 8210,
    lastRun: "4 h ago",
    errors24h: 212,
    owner: "Admissions",
    dependsOn: 2,
    feeds: 3,
  },
  {
    id: "5540171",
    name: "Legacy GreenAPI relay",
    platform: "Make.com",
    health: "warning",
    ops: 2160,
    lastRun: "1 d ago",
    errors24h: 7,
    owner: "Unassigned",
    dependsOn: 1,
    feeds: 0,
  },
  {
    id: "4738796",
    name: "Expense entry → accounting",
    platform: "Make.com",
    health: "healthy",
    ops: 3120,
    lastRun: "36 min ago",
    errors24h: 0,
    owner: "Finance",
    dependsOn: 1,
    feeds: 2,
  },
  {
    id: "6389026",
    name: "Mentor no-reply gate",
    platform: "Make.com",
    health: "healthy",
    ops: 18900,
    lastRun: "5 min ago",
    errors24h: 1,
    owner: "Academic",
    dependsOn: 2,
    feeds: 2,
  },
  {
    id: "3185520",
    name: "Affiliate lead capture",
    platform: "Make.com",
    health: "healthy",
    ops: 26400,
    lastRun: "3 min ago",
    errors24h: 0,
    owner: "Growth",
    dependsOn: 1,
    feeds: 3,
  },
  {
    id: "n8n-014",
    name: "Lead enrichment + dedupe",
    platform: "n8n",
    health: "healthy",
    ops: 96200,
    lastRun: "1 min ago",
    errors24h: 2,
    owner: "Platform",
    dependsOn: 2,
    feeds: 5,
  },
  {
    id: "n8n-021",
    name: "Lead data recovery watchdog",
    platform: "n8n",
    health: "healthy",
    ops: 44100,
    lastRun: "30 s ago",
    errors24h: 0,
    owner: "Platform",
    dependsOn: 1,
    feeds: 2,
  },
  {
    id: "n8n-033",
    name: "WhatsApp template send",
    platform: "n8n",
    health: "warning",
    ops: 138400,
    lastRun: "1 min ago",
    errors24h: 19,
    owner: "Growth",
    dependsOn: 3,
    feeds: 1,
  },
  {
    id: "n8n-041",
    name: "Zoom booking sync",
    platform: "n8n",
    health: "healthy",
    ops: 21600,
    lastRun: "12 min ago",
    errors24h: 0,
    owner: "Sales ops",
    dependsOn: 2,
    feeds: 2,
  },
  {
    id: "n8n-047",
    name: "Fireflies → meeting summary",
    platform: "n8n",
    health: "healthy",
    ops: 1840,
    lastRun: "2 h ago",
    errors24h: 0,
    owner: "Management",
    dependsOn: 1,
    feeds: 3,
  },
  {
    id: "n8n-052",
    name: "Nightly CRM reconciliation",
    platform: "n8n",
    health: "failing",
    ops: 900,
    lastRun: "22 h ago",
    errors24h: 96,
    owner: "Platform",
    dependsOn: 4,
    feeds: 1,
  },
  {
    id: "n8n-058",
    name: "Coordinator pool assignment",
    platform: "n8n",
    health: "warning",
    ops: 15200,
    lastRun: "8 min ago",
    errors24h: 11,
    owner: "Academic",
    dependsOn: 2,
    feeds: 2,
  },
  {
    id: "fb-1001",
    name: "Lead status rules",
    platform: "Fireberry",
    health: "healthy",
    ops: 74300,
    lastRun: "1 min ago",
    errors24h: 0,
    owner: "Sales ops",
    dependsOn: 5,
    feeds: 6,
  },
  {
    id: "fb-1011",
    name: "Deal stage automation",
    platform: "Fireberry",
    health: "healthy",
    ops: 31700,
    lastRun: "4 min ago",
    errors24h: 0,
    owner: "Sales ops",
    dependsOn: 3,
    feeds: 4,
  },
  {
    id: "fb-1036",
    name: "Owner reassignment on inactivity",
    platform: "Fireberry",
    health: "warning",
    ops: 5400,
    lastRun: "48 min ago",
    errors24h: 4,
    owner: "Sales ops",
    dependsOn: 2,
    feeds: 2,
  },
  {
    id: "fb-1042",
    name: "Summary map field writer",
    platform: "Fireberry",
    health: "healthy",
    ops: 22800,
    lastRun: "6 min ago",
    errors24h: 0,
    owner: "Admissions",
    dependsOn: 3,
    feeds: 1,
  },
  {
    id: "fb-1055",
    name: "Duplicate lead merge",
    platform: "Fireberry",
    health: "healthy",
    ops: 9600,
    lastRun: "18 min ago",
    errors24h: 0,
    owner: "Platform",
    dependsOn: 2,
    feeds: 2,
  },
  {
    id: "fb-1063",
    name: "Task generator — admissions",
    platform: "Fireberry",
    health: "healthy",
    ops: 41200,
    lastRun: "2 min ago",
    errors24h: 1,
    owner: "Admissions",
    dependsOn: 2,
    feeds: 3,
  },
  {
    id: "fb-1074",
    name: "Service call escalation",
    platform: "Fireberry",
    health: "healthy",
    ops: 7300,
    lastRun: "27 min ago",
    errors24h: 0,
    owner: "Support",
    dependsOn: 1,
    feeds: 2,
  },
];

/** Totals reflect the full estate; the table above is the monitored subset. */
export const estate = {
  total: 341,
  healthy: 296,
  warning: 31,
  failing: 14,
  dependencies: 793,
  // 2.6x the plan allowance — the overspend the real Command Center surfaced.
  opsConsumed: 2_612_400,
  opsPlan: 1_000_000,
};

export const errorSeries = [
  { day: "Jul 23", errors: 41, runs: 47200 },
  { day: "Jul 24", errors: 38, runs: 48100 },
  { day: "Jul 25", errors: 52, runs: 46800 },
  { day: "Jul 26", errors: 29, runs: 31200 },
  { day: "Jul 27", errors: 24, runs: 28900 },
  { day: "Jul 28", errors: 61, runs: 49600 },
  { day: "Jul 29", errors: 88, runs: 51200 },
  { day: "Jul 30", errors: 74, runs: 50400 },
  { day: "Jul 31", errors: 46, runs: 49800 },
  { day: "Aug 1", errors: 39, runs: 48200 },
  { day: "Aug 2", errors: 35, runs: 33100 },
  { day: "Aug 3", errors: 31, runs: 29700 },
  { day: "Aug 4", errors: 212, runs: 50900 },
  { day: "Aug 5", errors: 308, runs: 51400 },
];

export const platformBreakdown = [
  { platform: "Make.com", count: 168, ops: 892400 },
  { platform: "n8n", count: 94, ops: 398200 },
  { platform: "Fireberry", count: 79, ops: 122000 },
];

// --- Dependency graph -------------------------------------------------------
// Edges are inferred from what each automation reads and writes, which is why
// each one records how it was derived.

export type GraphNodeKind =
  "source" | "make" | "n8n" | "fireberry" | "outbound";

export type GraphNode = {
  id: string;
  label: string;
  sub: string;
  kind: GraphNodeKind;
  health: Health;
  x: number;
  y: number;
};

export const graphNodes: GraphNode[] = [
  {
    id: "src-meta",
    label: "Meta Lead Ads",
    sub: "webhook",
    kind: "source",
    health: "healthy",
    x: 0,
    y: 40,
  },
  {
    id: "src-wa",
    label: "WhatsApp inbound",
    sub: "webhook",
    kind: "source",
    health: "healthy",
    x: 0,
    y: 170,
  },
  {
    id: "src-form",
    label: "Questionnaire form",
    sub: "webhook",
    kind: "source",
    health: "failing",
    x: 0,
    y: 300,
  },

  {
    id: "mk-router",
    label: "Lead Router",
    sub: "Make 3155605",
    kind: "make",
    health: "healthy",
    x: 250,
    y: 40,
  },
  {
    id: "mk-dispatch",
    label: "Message Dispatcher",
    sub: "Make 3901466",
    kind: "make",
    health: "warning",
    x: 250,
    y: 170,
  },
  {
    id: "mk-quest",
    label: "Questionnaire intake",
    sub: "Make 5299550",
    kind: "make",
    health: "failing",
    x: 250,
    y: 300,
  },

  {
    id: "n8n-enrich",
    label: "Enrichment + dedupe",
    sub: "n8n-014",
    kind: "n8n",
    health: "healthy",
    x: 500,
    y: 105,
  },
  {
    id: "n8n-recon",
    label: "CRM reconciliation",
    sub: "n8n-052",
    kind: "n8n",
    health: "failing",
    x: 500,
    y: 300,
  },

  {
    id: "fb-lead",
    label: "Lead record",
    sub: "Fireberry obj 1",
    kind: "fireberry",
    health: "healthy",
    x: 750,
    y: 40,
  },
  {
    id: "fb-map",
    label: "Summary map field",
    sub: "pcfsuccessmap",
    kind: "fireberry",
    health: "healthy",
    x: 750,
    y: 300,
  },
  {
    id: "fb-deal",
    label: "Deal record",
    sub: "Fireberry obj 1011",
    kind: "fireberry",
    health: "healthy",
    x: 750,
    y: 170,
  },

  {
    id: "out-tmpl",
    label: "WhatsApp template",
    sub: "n8n-033",
    kind: "outbound",
    health: "warning",
    x: 1000,
    y: 105,
  },
  {
    id: "out-rep",
    label: "Rep assignment",
    sub: "fb-1001",
    kind: "outbound",
    health: "healthy",
    x: 1000,
    y: 235,
  },
];

export type GraphEdge = {
  id: string;
  source: string;
  target: string;
  /** Short derivation kind, shown on the edge itself. */
  derivedFrom: string;
  /** The actual evidence, shown in the detail panel. Inference can be wrong,
   *  so the tool has to be able to justify every edge it drew. */
  evidence: string;
  /** True when the edge was guessed from a shared key rather than read from an
   *  explicit reference — the class most likely to be wrong. */
  weak?: boolean;
};

export const graphEdges: GraphEdge[] = [
  {
    id: "e1",
    source: "src-meta",
    target: "mk-router",
    derivedFrom: "webhook binding",
    evidence:
      "Scenario 3155605 module [1] is a custom webhook whose URL is registered as the Meta Lead Ads callback.",
  },
  {
    id: "e2",
    source: "src-wa",
    target: "mk-dispatch",
    derivedFrom: "webhook binding",
    evidence:
      "Scenario 3901466 module [1] listens on the WhatsApp inbound webhook.",
  },
  {
    id: "e3",
    source: "src-form",
    target: "mk-quest",
    derivedFrom: "webhook binding",
    evidence:
      "Scenario 5299550 module [1] is bound to the questionnaire form webhook.",
  },
  {
    id: "e4",
    source: "mk-router",
    target: "n8n-enrich",
    derivedFrom: "HTTP module target",
    evidence: "Module [14] issues POST to the n8n-014 production webhook URL.",
  },
  {
    id: "e5",
    source: "mk-dispatch",
    target: "n8n-enrich",
    derivedFrom: "HTTP module target",
    evidence: "Module [22] issues POST to the same n8n-014 webhook URL.",
  },
  {
    id: "e6",
    source: "mk-quest",
    target: "fb-map",
    derivedFrom: "field write",
    evidence: "Module [163] writes Fireberry field pcfsuccessmap on object 1.",
  },
  {
    id: "e7",
    source: "mk-quest",
    target: "n8n-recon",
    derivedFrom: "shared record key",
    evidence:
      "Both touch Fireberry object 1 keyed on accountid. Neither references the other — this edge is inferred from the shared key alone.",
    weak: true,
  },
  {
    id: "e8",
    source: "n8n-enrich",
    target: "fb-lead",
    derivedFrom: "field write",
    evidence: "Node 'Update lead' writes 6 fields on Fireberry object 1.",
  },
  {
    id: "e9",
    source: "n8n-enrich",
    target: "fb-deal",
    derivedFrom: "field write",
    evidence: "Node 'Update deal' writes 2 fields on object 1011.",
  },
  {
    id: "e10",
    source: "n8n-recon",
    target: "fb-map",
    derivedFrom: "field read + write",
    evidence:
      "Reads then rewrites pcfsuccessmap during nightly reconciliation.",
  },
  {
    id: "e11",
    source: "fb-lead",
    target: "out-tmpl",
    derivedFrom: "status trigger",
    evidence:
      "Fireberry automation fires on statuscode change and calls n8n-033.",
  },
  {
    id: "e12",
    source: "fb-lead",
    target: "out-rep",
    derivedFrom: "status trigger",
    evidence:
      "Fireberry automation fires on statuscode change and assigns a record owner.",
  },
  {
    id: "e13",
    source: "fb-deal",
    target: "out-rep",
    derivedFrom: "stage trigger",
    evidence: "Deal stage change triggers owner reassignment on object 1011.",
  },
  {
    id: "e14",
    source: "fb-map",
    target: "out-rep",
    derivedFrom: "field read",
    evidence: "Rep assignment reads pcfsuccessmap to choose a track owner.",
    weak: true,
  },
];

// --- Operating metrics ------------------------------------------------------
// Success rate is derived from errorSeries rather than written down, so the
// headline number can never drift away from the chart sitting next to it.

function totals(from: number, to: number) {
  const window = errorSeries.slice(from, to);
  const errors = window.reduce((sum, d) => sum + d.errors, 0);
  const runs = window.reduce((sum, d) => sum + d.runs, 0);
  return { errors, runs, successPct: (1 - errors / runs) * 100 };
}

/** Last seven days, Jul 30 – Aug 5. */
export const last7 = totals(7, 14);
/** The seven before that, Jul 23 – 29. */
export const prev7 = totals(0, 7);

/** Negative: the Questionnaire intake failure dragged the week down. */
export const successRateDeltaPp = last7.successPct - prev7.successPct;

/** Weekly readings since the tool went live, oldest first. The headline
 *  numbers and their deltas are read off these, so a tile can never disagree
 *  with its own sparkline. */
const weekly = {
  hoursReclaimed: [9.8, 10.6, 11.2, 12.1, 12.4, 13.1, 13.65, 14.5],
  /** Before the tool, a failure surfaced when a rep noticed a missing lead. */
  meanTimeToDetect: [310, 142, 38, 12, 7.4, 5.1, 4.6, 4.2],
  /** Detection got fast; resolution has not. The failures left are the hard
   *  ones, so this metric is deliberately moving the wrong way. */
  meanTimeToResolve: [49, 52, 55, 54, 58, 60, 61, 68],
  /** Make operations, millions per month against a 1M plan. */
  opsMillions: [0.94, 1.12, 1.38, 1.71, 2.02, 2.34, 2.61],
} as const;

const last = (xs: readonly number[]) => xs[xs.length - 1];
const pctChange = (xs: readonly number[]) =>
  (last(xs) / xs[xs.length - 2] - 1) * 100;

export const operations = {
  weekly,
  hoursReclaimedPerWeek: last(weekly.hoursReclaimed),
  hoursReclaimedDeltaPct: pctChange(weekly.hoursReclaimed),
  meanTimeToDetectMinutes: last(weekly.meanTimeToDetect),
  meanTimeToDetectBeforeMinutes: weekly.meanTimeToDetect[0],
  meanTimeToResolveMinutes: last(weekly.meanTimeToResolve),
  meanTimeToResolveDeltaPct: pctChange(weekly.meanTimeToResolve),
  runsPerDay: errorSeries[errorSeries.length - 1].runs,
} as const;

/** Daily success rate, for the 14-day sparkline. */
export const successSeries = errorSeries.map(
  (d) => (1 - d.errors / d.runs) * 100,
);

/** Worst offenders by error volume — derived, so it stays true to the table. */
export const worstOffenders = [...automations]
  .filter((a) => a.errors24h > 0)
  .sort((a, b) => b.errors24h - a.errors24h)
  .slice(0, 5);

/**
 * Everything reachable downstream of a node, for impact highlighting.
 *
 * `ignoredEdges` are edges a human has marked incorrect. They are excluded
 * from the traversal, which is the point of the correction: a wrong edge would
 * otherwise keep inflating the blast radius of every incident above it.
 */
export function downstreamOf(
  nodeId: string,
  ignoredEdges: ReadonlySet<string> = new Set(),
): Set<string> {
  const reached = new Set<string>();
  const queue = [nodeId];
  while (queue.length) {
    const current = queue.shift()!;
    for (const edge of graphEdges) {
      if (ignoredEdges.has(edge.id)) continue;
      if (edge.source === current && !reached.has(edge.target)) {
        reached.add(edge.target);
        queue.push(edge.target);
      }
    }
  }
  return reached;
}
