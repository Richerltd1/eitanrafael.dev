"use client";

import { CalendarOff } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CURRENT_WEEK,
  DAY_NAMES,
  DAY_SHORT,
  STATUS_ORDER,
  STATUS_SECTION,
  STATUS_TONE,
  TODAY_DAY,
  dayDate,
  type WeeklyEntry,
  type WeeklyStatus,
} from "../_data/fixtures";
import { TaskRow } from "./task-row";

type Section = {
  key: string;
  title: string;
  meta?: string;
  dot: string;
  bar: string;
  today?: boolean;
  entries: WeeklyEntry[];
};

export function WeeklyBoard({
  entries,
  grouping,
  weekStart,
  nextWeekStart,
  filtered,
  onToggle,
  onStatus,
  onMove,
  onOpen,
}: {
  entries: WeeklyEntry[];
  grouping: "day" | "status";
  weekStart: string;
  nextWeekStart?: string;
  filtered: boolean;
  onToggle: (id: string) => void;
  onStatus: (id: string, status: WeeklyStatus) => void;
  onMove: (id: string, day: number) => void;
  onOpen: (id: string) => void;
}) {
  const sections: Section[] =
    grouping === "day"
      ? DAY_NAMES.map((name, day) => ({
          key: `day-${day}`,
          title: name,
          meta: dayDate(weekStart, day),
          dot: "bg-muted-foreground/40",
          bar: "bg-healthy",
          today: weekStart === CURRENT_WEEK && day === TODAY_DAY,
          entries: entries.filter((e) => e.day === day),
        }))
      : STATUS_ORDER.map((status) => ({
          key: `st-${status}`,
          title: STATUS_SECTION[status],
          dot: STATUS_TONE[status].dot,
          bar: STATUS_TONE[status].bar,
          entries: entries.filter((e) => e.status === status),
        }));

  const visible =
    grouping === "day" ? sections : sections.filter((s) => s.entries.length > 0);

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border px-6 py-14 text-center">
        <CalendarOff className="size-7 text-muted-foreground/40" />
        <p className="text-[13px] font-medium">
          {filtered ? "אין משימות התואמות לסינון" : "אין משימות מתוכננות"}
        </p>
        <p className="text-[11.5px] text-muted-foreground">
          {filtered
            ? "נסה להסיר חלק מהסינונים"
            : "הוסף משימות לתכנון השבועי שלך"}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {visible.map((section) => {
        const total = section.entries.filter(
          (e) => e.status !== "carried_over",
        ).length;
        const done = section.entries.filter(
          (e) => e.status === "completed",
        ).length;
        const pct = total === 0 ? 0 : Math.round((done / total) * 100);

        return (
          <section
            key={section.key}
            className={cn(
              "overflow-hidden rounded-lg border bg-card/40",
              section.today ? "border-violet-400/30" : "border-border",
            )}
          >
            <header className="flex items-center gap-2 border-b border-border bg-card/60 px-3 py-2">
              {grouping === "day" ? (
                <span
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-md text-[10.5px] font-semibold",
                    section.today
                      ? "bg-violet-500/20 text-violet-200"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {DAY_SHORT[Number(section.key.split("-")[1])]}
                </span>
              ) : (
                <span
                  className={cn("size-2 shrink-0 rounded-full", section.dot)}
                />
              )}
              <span className="text-[12.5px] font-medium">{section.title}</span>
              {section.meta && (
                <span
                  className="font-mono text-[10.5px] text-muted-foreground"
                  dir="ltr"
                >
                  {section.meta}
                </span>
              )}
              {section.today && (
                <span className="rounded-full bg-violet-500/15 px-1.5 py-px text-[10px] text-violet-200">
                  היום
                </span>
              )}

              <span className="mr-auto flex items-center gap-2">
                {total > 0 && (
                  <span className="hidden h-1 w-16 overflow-hidden rounded-full bg-muted sm:block">
                    <span
                      className={cn(
                        "block h-full rounded-full transition-all duration-500",
                        section.bar,
                      )}
                      style={{ width: `${pct}%` }}
                    />
                  </span>
                )}
                <span className="font-mono text-[10.5px] text-muted-foreground">
                  {grouping === "day"
                    ? `${done}/${total}`
                    : section.entries.length}
                </span>
              </span>
            </header>

            {section.entries.length === 0 ? (
              <p className="px-3 py-3 text-[11.5px] text-muted-foreground">
                אין משימות מתוכננות ליום זה
              </p>
            ) : (
              <div>
                {section.entries.map((entry) => (
                  <TaskRow
                    key={entry.id}
                    entry={entry}
                    onToggle={onToggle}
                    onStatus={onStatus}
                    onMove={onMove}
                    onOpen={onOpen}
                    canMove={
                      nextWeekStart !== undefined &&
                      entry.status !== "carried_over"
                    }
                    nextWeekStart={nextWeekStart}
                  />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
