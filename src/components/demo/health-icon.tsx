import { CircleCheck, CircleX, TriangleAlert } from "lucide-react";

export type HealthState = "healthy" | "warning" | "failing";

/**
 * The shape carries the state as well as the colour, so health is never told
 * by colour alone: a check, a warning triangle, a cross.
 */
const ICON = {
  healthy: { Icon: CircleCheck, tone: "text-healthy" },
  warning: { Icon: TriangleAlert, tone: "text-warn" },
  failing: { Icon: CircleX, tone: "text-fault" },
} as const;

export function HealthIcon({
  health,
  className = "size-3.5",
}: {
  health: HealthState;
  className?: string;
}) {
  const { Icon, tone } = ICON[health];
  return <Icon aria-hidden className={`shrink-0 ${tone} ${className}`} />;
}
