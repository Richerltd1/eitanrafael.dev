"use client";

import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  ListChecks,
  MessageSquare,
  Target,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  DAY_NAMES,
  PRIORITY_LABEL,
  PRIORITY_TONE,
  STATUS_LABEL,
  STATUS_TONE,
  dayDate,
  isOverdue,
  personById,
  projectById,
  type WeeklyEntry,
  type WeeklyStatus,
} from "../_data/fixtures";

const SETTABLE: { status: WeeklyStatus; icon: typeof Clock }[] = [
  { status: "planned", icon: Clock },
  { status: "in_progress", icon: Clock },
  { status: "completed", icon: CheckCircle2 },
  { status: "not_completed", icon: XCircle },
];

export function TaskRow({
  entry,
  onToggle,
  onStatus,
  onMove,
  onOpen,
  canMove,
  nextWeekStart,
}: {
  entry: WeeklyEntry;
  onToggle: (id: string) => void;
  onStatus: (id: string, status: WeeklyStatus) => void;
  onMove: (id: string, day: number) => void;
  onOpen: (id: string) => void;
  canMove: boolean;
  nextWeekStart?: string;
}) {
  const done = entry.status === "completed";
  const moved = entry.status === "carried_over";
  const overdue = isOverdue(entry);
  const tone = STATUS_TONE[entry.status];
  const project = projectById(entry.projectId);
  const assignee = personById(entry.assigneeId);

  return (
    <div
      className={cn(
        "group flex items-start gap-2.5 border-b border-border/60 px-3 py-2 transition-colors last:border-b-0",
        done ? "bg-healthy/4 hover:bg-healthy/8" : "hover:bg-muted/30",
        moved && "opacity-60",
      )}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={done ? "בטל סימון הושלם" : "סמן כהושלם"}
        onClick={() => onToggle(entry.id)}
        disabled={moved}
        className={cn(
          "mt-0.5 grid size-4 shrink-0 place-items-center rounded-[5px] border transition-all duration-200",
          done
            ? "border-healthy bg-healthy text-ink"
            : "border-muted-foreground/40 hover:border-healthy/70 hover:bg-healthy/10",
          moved && "cursor-not-allowed opacity-50",
        )}
      >
        <Check
          className={cn(
            "size-3 transition-all duration-200",
            done ? "scale-100 opacity-100" : "scale-50 opacity-0",
          )}
          strokeWidth={3.5}
        />
      </button>

      <button
        type="button"
        onClick={() => onOpen(entry.id)}
        className="min-w-0 flex-1 cursor-pointer text-right"
      >
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          <span
            className={cn(
              "text-[13px] leading-snug font-medium transition-all",
              done && "text-muted-foreground line-through",
            )}
          >
            {entry.title}
          </span>

          {entry.carriedFrom && (
            <Badge
              variant="outline"
              className="h-4 gap-0.5 border-violet-400/30 bg-violet-400/10 px-1 text-[10px] text-violet-300"
            >
              <ArrowLeft className="size-2.5" />
              הועבר לכאן
            </Badge>
          )}
          {moved && entry.carriedTo && (
            <Badge
              variant="outline"
              className="h-4 gap-0.5 border-violet-400/30 bg-violet-400/10 px-1 font-mono text-[10px] text-violet-300"
            >
              <ArrowLeft className="size-2.5" />
              {dayDate(entry.carriedTo, 0)}
            </Badge>
          )}
          {overdue && (
            <Badge
              variant="outline"
              className="h-4 gap-0.5 border-fault/30 bg-fault/10 px-1 text-[10px] text-fault"
            >
              <AlertTriangle className="size-2.5" />
              עבר יעד
            </Badge>
          )}
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] text-muted-foreground">
          <span className="max-w-45 truncate">{project?.name}</span>
          <span
            className={cn(
              "rounded-full border px-1.5 py-px",
              PRIORITY_TONE[entry.priority],
            )}
          >
            {PRIORITY_LABEL[entry.priority]}
          </span>
          <span className="font-mono" dir="ltr">
            {dayDate(entry.weekStart, entry.day)}
          </span>
          <span className="flex items-center gap-1">
            <span className="grid size-4 place-items-center rounded-full bg-muted text-[9px] text-foreground/80">
              {assignee?.initials}
            </span>
            {assignee?.name}
          </span>
          {entry.checklist && (
            <span className="flex items-center gap-0.5 font-mono">
              <ListChecks className="size-3" />
              {entry.checklist.done}/{entry.checklist.total}
            </span>
          )}
          {entry.krs && entry.krs.length > 0 && (
            <span className="flex items-center gap-0.5 text-violet-300/80">
              <Target className="size-3" />
              <span className="font-mono">{entry.krs.length} KR</span>
            </span>
          )}
          {entry.notes.length > 0 && (
            <span className="flex items-center gap-0.5 text-warn">
              <MessageSquare className="size-3" />
              <span className="font-mono">{entry.notes.length}</span>
            </span>
          )}
        </div>
      </button>

      <div className="flex shrink-0 items-center gap-1">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="xs"
                className={cn("gap-1 px-1.5 text-[10.5px]", tone.text)}
              />
            }
          >
            <span className={cn("size-1.5 rounded-full", tone.dot)} />
            {STATUS_LABEL[entry.status]}
            <ChevronDown className="size-3 opacity-60" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            dir="rtl"
            className="font-hebrew min-w-44 text-right"
          >
            <DropdownMenuLabel>שנה סטטוס</DropdownMenuLabel>
            {SETTABLE.map(({ status, icon: Icon }) => (
              <DropdownMenuItem
                key={status}
                onClick={() => onStatus(entry.id, status)}
                className="text-[13px]"
              >
                <Icon className={cn("size-3.5", STATUS_TONE[status].text)} />
                {STATUS_LABEL[status]}
                {entry.status === status && (
                  <Check className="mr-auto size-3 opacity-60" />
                )}
              </DropdownMenuItem>
            ))}
            {canMove && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuLabel>
                  העבר לשבוע הבא
                  {nextWeekStart && (
                    <span className="mr-1 font-mono" dir="ltr">
                      ({dayDate(nextWeekStart, 0)})
                    </span>
                  )}
                </DropdownMenuLabel>
                {DAY_NAMES.map((name, day) => (
                  <DropdownMenuItem
                    key={name}
                    onClick={() => onMove(entry.id, day)}
                    className="text-[13px]"
                  >
                    <ArrowLeft className="size-3.5 text-violet-400" />
                    {name}
                    {nextWeekStart && (
                      <span
                        className="mr-auto font-mono text-[10px] text-muted-foreground"
                        dir="ltr"
                      >
                        {dayDate(nextWeekStart, day)}
                      </span>
                    )}
                  </DropdownMenuItem>
                ))}
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
