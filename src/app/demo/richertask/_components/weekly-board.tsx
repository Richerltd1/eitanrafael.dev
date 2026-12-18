"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarOff, GripVertical } from "lucide-react";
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
  /** Only set when grouping by day — the drop target index. */
  day?: number;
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
  onMoveToDay,
  onOpen,
  spotlightId = null,
}: {
  entries: WeeklyEntry[];
  grouping: "day" | "status";
  weekStart: string;
  nextWeekStart?: string;
  filtered: boolean;
  onToggle: (id: string) => void;
  onStatus: (id: string, status: WeeklyStatus) => void;
  onMove: (id: string, day: number) => void;
  onMoveToDay: (id: string, day: number) => void;
  onOpen: (id: string) => void;
  /** A task the case study's guide is pointing at. */
  spotlightId?: string | null;
}) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropDay, setDropDay] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const cardRefs = useRef(new Map<string, HTMLDivElement>());
  const pendingFocus = useRef<string | null>(null);

  /**
   * Put focus back on the moved card once React has committed it into its new
   * section. A requestAnimationFrame here is too early — the old node is gone
   * and the new one is not mounted yet, so focus silently lands on <body> and
   * the keyboard user cannot press the arrow again.
   *
   * Deliberately no dependency array and no setState: this must run after
   * every commit, and setting state in an effect body fails lint.
   */
  useEffect(() => {
    const id = pendingFocus.current;
    if (!id) return;
    pendingFocus.current = null;
    cardRefs.current.get(id)?.focus();
  });

  /** Rescheduling only makes sense against days, not status buckets. */
  const canReorder = grouping === "day";
  const lastDay = DAY_NAMES.length - 1;

  function reschedule(entry: WeeklyEntry, day: number) {
    if (day < 0 || day > lastDay || day === entry.day) return;
    onMoveToDay(entry.id, day);
    setAnnouncement(`${entry.title} — הועבר ליום ${DAY_NAMES[day]}`);
    // The card re-renders inside a different section; the effect above puts
    // focus back once that commit has landed.
    pendingFocus.current = entry.id;
  }

  const sections: Section[] =
    grouping === "day"
      ? DAY_NAMES.map((name, day) => ({
          key: `day-${day}`,
          title: name,
          meta: dayDate(weekStart, day),
          dot: "bg-muted-foreground/40",
          bar: "bg-healthy",
          today: weekStart === CURRENT_WEEK && day === TODAY_DAY,
          day,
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
      {/* Announcements for screen readers — a silent drag would leave a
          keyboard user with no idea the task moved. */}
      <p aria-live="polite" role="status" className="sr-only">
        {announcement}
      </p>

      {canReorder && (
        <p className="tabular-nums text-[10.5px] text-faint">
          גרירה או ↑↓ מעבירות משימה בין ימים
        </p>
      )}

      {visible.map((section) => {
        const total = section.entries.filter(
          (e) => e.status !== "carried_over",
        ).length;
        const done = section.entries.filter(
          (e) => e.status === "completed",
        ).length;
        const pct = total === 0 ? 0 : Math.round((done / total) * 100);
        const isDropTarget =
          canReorder && section.day !== undefined && dropDay === section.day;

        return (
          <section
            key={section.key}
            onDragOver={
              canReorder && section.day !== undefined
                ? (e) => {
                    // Without preventDefault the browser refuses the drop.
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                    setDropDay(section.day!);
                  }
                : undefined
            }
            onDrop={
              canReorder && section.day !== undefined
                ? (e) => {
                    e.preventDefault();
                    // Read the id off dataTransfer rather than React state:
                    // state is only guaranteed current a render after
                    // dragstart, so a fast drag could drop with a stale
                    // closure. dataTransfer is the HTML5 contract for exactly
                    // this. State is the fallback.
                    const id =
                      e.dataTransfer.getData("text/plain") || draggingId;
                    const entry = entries.find((x) => x.id === id);
                    if (entry) reschedule(entry, section.day!);
                    setDraggingId(null);
                    setDropDay(null);
                  }
                : undefined
            }
            className={cn(
              "overflow-hidden rounded-lg border bg-card/40 transition-colors",
              isDropTarget
                ? "border-t-2 border-dashed border-t-brand"
                : section.today
                  ? "border-brand/30"
                  : "border-border",
            )}
          >
            <header className="flex items-center gap-2 border-b border-border bg-card/60 px-3 py-2">
              {grouping === "day" ? (
                <span
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-md text-[10.5px] font-semibold",
                    section.today
                      ? "bg-brand/20 text-subtle"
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
                  className="tabular-nums text-[10.5px] text-muted-foreground"
                  dir="ltr"
                >
                  {section.meta}
                </span>
              )}
              {section.today && (
                <span className="rounded-full bg-brand/15 px-1.5 py-px text-[10px] text-subtle">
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
                <span className="tabular-nums text-[10.5px] text-muted-foreground">
                  {grouping === "day"
                    ? `${done}/${total}`
                    : section.entries.length}
                </span>
              </span>
            </header>

            {section.entries.length === 0 ? (
              <p className="px-3 py-3 text-[11.5px] text-muted-foreground">
                {isDropTarget ? "שחרר כאן" : "אין משימות מתוכננות ליום זה"}
              </p>
            ) : (
              <div>
                {section.entries.map((entry) => {
                  const draggable =
                    canReorder && entry.status !== "carried_over";
                  const isDragging = draggingId === entry.id;

                  return (
                    <div
                      key={entry.id}
                      data-entry-id={entry.id}
                      ref={(el) => {
                        if (el) cardRefs.current.set(entry.id, el);
                        else cardRefs.current.delete(entry.id);
                      }}
                      draggable={draggable}
                      tabIndex={draggable ? 0 : -1}
                      aria-label={
                        draggable
                          ? `${entry.title}. יום ${DAY_NAMES[entry.day]}. לחיצה על חץ למעלה או למטה מעבירה ליום אחר.`
                          : entry.title
                      }
                      onDragStart={(e) => {
                        // Firefox refuses to begin a drag unless dataTransfer
                        // carries something, even though the drop handler
                        // reads the id from React state rather than from here.
                        e.dataTransfer.setData("text/plain", entry.id);
                        e.dataTransfer.effectAllowed = "move";
                        setDraggingId(entry.id);
                      }}
                      onDragEnd={() => {
                        setDraggingId(null);
                        setDropDay(null);
                      }}
                      onKeyDown={(e) => {
                        if (!draggable) return;
                        // Up/Down rather than Left/Right: the days are stacked
                        // vertically here, so arrows follow what is on screen.
                        if (e.key === "ArrowDown") {
                          e.preventDefault();
                          reschedule(entry, entry.day + 1);
                        } else if (e.key === "ArrowUp") {
                          e.preventDefault();
                          reschedule(entry, entry.day - 1);
                        }
                      }}
                      className={cn(
                        // No outline-none here: it killed the global
                        // :focus-visible outline and the ring utilities that
                        // were meant to replace it never rendered, leaving the
                        // card with no focus indicator at all. Negative offset
                        // keeps the outline inside the section's overflow clip.
                        "flex items-stretch focus-visible:-outline-offset-2",
                        draggable && "cursor-grab active:cursor-grabbing",
                        isDragging &&
                          "opacity-90 shadow-lg motion-safe:rotate-[4deg]",
                      )}
                    >
                      {draggable && (
                        <span
                          aria-hidden
                          className="grid w-5 shrink-0 place-items-center text-faint opacity-40 transition-opacity group-hover:opacity-100"
                        >
                          <GripVertical className="size-3.5" />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <TaskRow
                          entry={entry}
                          onToggle={onToggle}
                          onStatus={onStatus}
                          onMove={onMove}
                          onOpen={onOpen}
                          spotlight={entry.id === spotlightId}
                          canMove={
                            nextWeekStart !== undefined &&
                            entry.status !== "carried_over"
                          }
                          nextWeekStart={nextWeekStart}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
