import { Minus, TrendingDown, TrendingUp } from "lucide-react";

/**
 * A metric an operator actually watches: value, the change against the
 * previous period, and the trend that produced it.
 *
 * `tone` is set per metric, not derived from the sign: a falling response
 * time is good news, a falling booking rate is not. Health colours keep their
 * meaning here — healthy is "better", fault is "worse", neutral is "flat" —
 * and the direction icon carries it too, so colour is never alone.
 *
 * Every demo that uses this is synthetic, and says so in its own top bar.
 */
export type KpiTone = "good" | "bad" | "flat";

type KpiTileProps = {
  label: string;
  value: string;
  delta: string;
  /** Direction of the change, independent of whether it is good. */
  direction: "up" | "down" | "flat";
  tone: KpiTone;
  /** Oldest first. Only the shape matters; no axis is drawn. */
  series: readonly number[];
  /** Short context under the value, e.g. "vs last week". */
  caption?: string;
  /** One line of interpretation, when the number needs it. */
  note?: string;
};

const TONE_CLASS: Record<KpiTone, string> = {
  good: "text-healthy",
  bad: "text-fault",
  flat: "text-subtle",
};

const TONE_HEX: Record<KpiTone, string> = {
  good: "#3fd5be",
  bad: "#ff6f5e",
  flat: "#a4a9b2",
};

export function Sparkline({
  series,
  tone,
}: {
  series: readonly number[];
  tone: KpiTone;
}) {
  const w = 96;
  const h = 28;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;
  const pts = series.map((v, i) => {
    const x = (i / (series.length - 1)) * (w - 4) + 2;
    const y = h - 3 - ((v - min) / span) * (h - 6);
    return [x, y] as const;
  });
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={w}
      height={h}
      aria-hidden
      className="shrink-0 overflow-visible"
    >
      <polyline
        points={pts.map(([x, y]) => `${x},${y}`).join(" ")}
        fill="none"
        stroke="#364050"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={lx} cy={ly} r="2.5" fill={TONE_HEX[tone]} />
    </svg>
  );
}

export function KpiTile({
  label,
  value,
  delta,
  direction,
  tone,
  series,
  caption,
  note,
}: KpiTileProps) {
  const Icon =
    direction === "up"
      ? TrendingUp
      : direction === "down"
        ? TrendingDown
        : Minus;
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card px-4 py-3.5">
      <p className="text-[11px] leading-snug text-muted-foreground">{label}</p>
      <div className="flex items-end justify-between gap-3">
        <p
          className="font-mono text-2xl leading-none text-fg tabular-nums"
          dir="ltr"
        >
          {value}
        </p>
        <Sparkline series={series} tone={tone} />
      </div>
      <p
        className={`flex items-center gap-1.5 font-mono text-[11px] ${TONE_CLASS[tone]}`}
      >
        <Icon aria-hidden className="size-3.5 shrink-0" />
        <span dir="ltr">{delta}</span>
        {caption && <span className="text-muted-foreground">{caption}</span>}
      </p>
      {note && (
        <p className="-mt-1.5 text-[11px] leading-snug text-faint">{note}</p>
      )}
    </div>
  );
}
