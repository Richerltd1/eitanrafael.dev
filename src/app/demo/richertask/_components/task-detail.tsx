"use client";

import { useState } from "react";
import { MessageSquarePlus, Save, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  DAY_NAMES,
  PRIORITY_LABEL,
  PRIORITY_TONE,
  STATUS_LABEL,
  STATUS_TONE,
  dayDate,
  deadlineDate,
  personById,
  projectById,
  workspaceById,
  type WeeklyEntry,
} from "../_data/fixtures";

export function TaskDetail({
  entry,
  onClose,
  onAddNote,
}: {
  entry: WeeklyEntry | null;
  onClose: () => void;
  onAddNote: (id: string, text: string) => void;
}) {
  const [draft, setDraft] = useState("");

  if (!entry) return null;

  const project = projectById(entry.projectId);
  const workspace = workspaceById(entry.workspaceId);
  const assignee = personById(entry.assigneeId);
  const tone = STATUS_TONE[entry.status];
  const checklistPct = entry.checklist
    ? Math.round((entry.checklist.done / entry.checklist.total) * 100)
    : null;

  const meta: [string, string][] = [
    ["מרחב עבודה", workspace?.name ?? "ללא מרחב"],
    ["פרויקט", project?.name ?? "ללא פרויקט"],
    ["אחראי", assignee ? `${assignee.name} · ${assignee.title}` : "לא משויך"],
    ["עדיפות", PRIORITY_LABEL[entry.priority]],
    [
      "יום מתוכנן",
      `${DAY_NAMES[entry.day]} ${dayDate(entry.weekStart, entry.day)}`,
    ],
    ["יעד השבוע", `יום חמישי ${deadlineDate(entry.weekStart)}`],
    ["מזהה משימה", entry.taskId],
  ];

  const entryId = entry.id;

  function submit() {
    const text = draft.trim();
    if (text === "") return;
    onAddNote(entryId, text);
    setDraft("");
  }

  return (
    <Dialog
      open={entry !== null}
      onOpenChange={(open) => {
        if (!open) {
          setDraft("");
          onClose();
        }
      }}
    >
      <DialogContent
        dir="rtl"
        className="font-hebrew max-h-[85vh] gap-0 overflow-y-auto text-right sm:max-w-xl"
      >
        <DialogHeader className="pl-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={cn("h-5 gap-1 px-1.5 text-[10.5px]", tone.chip)}
            >
              <span className={cn("size-1.5 rounded-full", tone.dot)} />
              {STATUS_LABEL[entry.status]}
            </Badge>
            <Badge
              variant="outline"
              className={cn("h-5 px-1.5 text-[10.5px]", PRIORITY_TONE[entry.priority])}
            >
              עדיפות {PRIORITY_LABEL[entry.priority]}
            </Badge>
            {entry.carriedFrom && (
              <Badge
                variant="outline"
                className="h-5 border-brand/30 bg-brand/10 px-1.5 text-[10.5px] text-brand"
              >
                הועבר משבוע {dayDate(entry.carriedFrom, 0)}
              </Badge>
            )}
          </div>
          <DialogTitle className="font-hebrew text-[15px] leading-snug">
            {entry.title}
          </DialogTitle>
          <DialogDescription className="text-[12.5px] leading-relaxed">
            {entry.description}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 grid grid-cols-1 gap-px sm:grid-cols-2">
          {meta.map(([k, v]) => (
            <div
              key={k}
              className="flex items-baseline justify-between gap-3 border-b border-border py-2"
            >
              <span className="text-[11px] text-muted-foreground">{k}</span>
              <span
                className={cn(
                  "truncate text-[12px]",
                  k === "מזהה משימה" && "font-mono",
                )}
              >
                {v}
              </span>
            </div>
          ))}
        </div>

        {entry.checklist && checklistPct !== null && (
          <div className="mt-4 rounded-lg border border-border bg-card px-3 py-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[12px]">צ׳ק ליסט</span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {entry.checklist.done}/{entry.checklist.total} · {checklistPct}%
              </span>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-healthy transition-all duration-500"
                style={{ width: `${checklistPct}%` }}
              />
            </div>
          </div>
        )}

        {entry.krs && entry.krs.length > 0 && (
          <div className="mt-4">
            <p className="text-[11px] text-muted-foreground">יעדים מקושרים</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {entry.krs.map((kr) => (
                <Badge
                  key={kr}
                  variant="outline"
                  className="h-5 gap-1 border-brand/25 bg-brand/10 px-1.5 text-[10.5px] text-subtle"
                >
                  <Target className="size-2.5" />
                  {kr}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4">
          <p className="text-[11px] text-muted-foreground">
            היסטוריית הערות ({entry.notes.length})
          </p>
          <div className="mt-2 space-y-2">
            {entry.notes.length === 0 && (
              <p className="rounded-lg border border-dashed border-border px-3 py-3 text-[12px] text-muted-foreground">
                אין הערות למשימה זו
              </p>
            )}
            {entry.notes.map((note) => (
              <div
                key={note.id}
                className="rounded-lg border border-warn/20 bg-warn/5 px-3 py-2"
              >
                <p className="text-[12.5px] leading-relaxed">{note.text}</p>
                <p className="mt-1 flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
                  <span>{note.author}</span>
                  <span className="font-mono" dir="ltr">
                    {note.at}
                  </span>
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3">
          <label
            htmlFor="rt-note"
            className="flex items-center gap-1.5 text-[11px] text-muted-foreground"
          >
            <MessageSquarePlus className="size-3" />
            הוספת הערת מנהל
          </label>
          <textarea
            id="rt-note"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={2}
            placeholder="הוסף הערה למשימה..."
            /* A 1px border change is too weak a focus indicator on its own;
               add a ring so the field is unmistakably focused. */
            className="mt-1.5 w-full resize-none rounded-lg border border-input bg-input/30 px-3 py-2 text-[12.5px] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-brand/50"
          />
          <div className="mt-1.5 flex items-center gap-2">
            <Button size="xs" onClick={submit} disabled={draft.trim() === ""}>
              <Save className="size-3" />
              שמור
            </Button>
            <Button size="xs" variant="ghost" onClick={() => setDraft("")}>
              ביטול
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
