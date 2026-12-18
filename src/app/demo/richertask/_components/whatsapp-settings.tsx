"use client";

import { useState } from "react";
import { ChevronDown, Send, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import {
  CURRENT_WEEK,
  PEOPLE,
  PROJECTS,
  personById,
  projectById,
  workspaceById,
  type WeeklyEntry,
} from "../_data/fixtures";
import {
  WA_EVENTS,
  maskedPhone,
  recipientsFor,
  type ProjectNotify,
  type WaEvent,
  type WaSendable,
} from "../_data/whatsapp";
import { WhatsAppSend } from "./whatsapp-send";

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "inline-flex h-[18px] w-8 shrink-0 items-center rounded-full border px-[2px] transition-colors duration-200",
        checked
          ? "border-brand bg-brand"
          : "border-ink-600 bg-ink-800 hover:border-muted-foreground/60",
      )}
    >
      <span
        className={cn(
          "size-3 rounded-full transition-transform duration-200 ease-out-expo motion-reduce:transition-none",
          checked ? "-translate-x-3.5 bg-ink-950" : "translate-x-0 bg-subtle",
        )}
      />
    </button>
  );
}

function RecipientPicker({
  projectId,
  value,
  onChange,
}: {
  projectId: string;
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const project = projectById(projectId);
  const department = workspaceById(project?.workspaceId ?? "")?.department;
  // People from the project's own department first: the likely picks.
  const people = [...PEOPLE].sort(
    (a, b) =>
      Number(b.department === department) - Number(a.department === department),
  );
  const chosen = value
    .map((id) => personById(id))
    .filter((p) => p !== undefined);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`נמענים בפרויקט ${project?.name ?? ""}`}
        className="flex items-center gap-2 rounded-md border border-transparent px-1.5 py-1 text-[11.5px] transition-colors hover:border-border hover:bg-muted/40 data-popup-open:border-border data-popup-open:bg-muted/40"
      >
        {chosen.length === 0 ? (
          <span className="flex items-center gap-1.5 text-warn">
            <UserPlus className="size-3.5" />
            אין נמענים
          </span>
        ) : (
          <>
            <span className="flex">
              {chosen.slice(0, 3).map((p, i) => (
                <span
                  key={p.id}
                  className={cn(
                    "grid size-6 place-items-center rounded-full border-2 border-ink-900 bg-muted text-[9.5px]",
                    i > 0 && "-ms-1.5",
                  )}
                >
                  {p.initials}
                </span>
              ))}
            </span>
            <span className="max-w-40 truncate text-subtle">
              {chosen.length === 1
                ? chosen[0].name
                : `${chosen[0].name.split(" ")[0]} ועוד ${chosen.length - 1}`}
            </span>
          </>
        )}
        <ChevronDown className="size-3 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel>מי מקבל הודעות מהפרויקט</DropdownMenuLabel>
          {people.map((person) => (
            <DropdownMenuCheckboxItem
              key={person.id}
              checked={value.includes(person.id)}
              onCheckedChange={(checked) =>
                onChange(
                  checked
                    ? [...value, person.id]
                    : value.filter((id) => id !== person.id),
                )
              }
              className="text-[12px]"
            >
              <span className="flex-1">{person.name}</span>
              <span dir="ltr" className="tabular-nums text-[10px] text-faint">
                {maskedPhone(person.id)}
              </span>
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** A task from the project to put in the preview message. */
function sampleEntry(
  entries: WeeklyEntry[],
  projectId: string,
): WeeklyEntry | undefined {
  const own = entries.filter((e) => e.projectId === projectId);
  return (
    own.find((e) => e.weekStart === CURRENT_WEEK && e.status !== "completed") ??
    own.find((e) => e.weekStart === CURRENT_WEEK) ??
    own[0]
  );
}

export function WhatsAppSettings({
  notify,
  onChange,
  selectedId,
  onSelect,
  entries,
  spotlight = false,
  replay: guideReplay = 0,
}: {
  notify: Record<string, ProjectNotify>;
  onChange: (projectId: string, next: ProjectNotify) => void;
  selectedId: string;
  onSelect: (projectId: string) => void;
  entries: WeeklyEntry[];
  /** The case study's guide is pointing at the selected project. */
  spotlight?: boolean;
  /** Bumped by the guide to play the preview again. */
  replay?: number;
}) {
  const [event, setEvent] = useState<WaSendable>("done");
  const [replay, setReplay] = useState(0);

  const project = projectById(selectedId);
  const settings = notify[selectedId];
  const entry = sampleEntry(entries, selectedId);
  const to = entry && settings ? recipientsFor(event, entry, settings) : [];
  const enabled = settings?.events[event] ?? false;
  const blocked = !enabled
    ? "ההתראה הזו כבויה בפרויקט, ולכן לא תישלח הודעה."
    : to.length === 0
      ? "אין נמענים בפרויקט, ולכן לא תישלח הודעה."
      : null;

  function setEventFor(projectId: string, id: WaEvent, value: boolean) {
    const current = notify[projectId];
    onChange(projectId, {
      ...current,
      events: { ...current.events, [id]: value },
    });
  }

  return (
    <div className="space-y-3">
      <p className="max-w-[70ch] text-[12.5px] leading-relaxed text-subtle">
        כל פרויקט קובע מי מקבל הודעות WhatsApp ועל אילו אירועים. ההודעות יוצאות
        דרך HookMyApp, בתבניות שאושרו ב-Meta. הודעה שנכשלה נשלחת שוב, עד חמישה
        ניסיונות.
      </p>

      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-[11px]">פרויקט</TableHead>
                <TableHead className="text-[11px]">נמענים</TableHead>
                {WA_EVENTS.map((ev) => (
                  <TableHead key={ev.id} className="h-auto py-2 text-[11px]">
                    <span className="block leading-tight">{ev.label}</span>
                    <span className="block text-[10px] leading-tight font-normal text-faint">
                      {ev.to}
                    </span>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {PROJECTS.map((p) => {
                const s = notify[p.id];
                const selected = p.id === selectedId;
                return (
                  <TableRow
                    key={p.id}
                    data-state={selected ? "selected" : undefined}
                    onClick={() => onSelect(p.id)}
                    className={cn(
                      "cursor-pointer transition-shadow duration-300 data-[state=selected]:bg-brand/8",
                      selected &&
                        spotlight &&
                        "shadow-[inset_0_0_0_1px_var(--color-brand)]",
                    )}
                  >
                    <TableCell className="py-1.5">
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onSelect(p.id)}
                        className="block max-w-56 text-right"
                      >
                        <span
                          className={cn(
                            "block truncate text-[12.5px] font-medium",
                            selected && "text-brand",
                          )}
                        >
                          {p.name}
                        </span>
                        <span className="block text-[10.5px] text-muted-foreground">
                          {workspaceById(p.workspaceId)?.departmentLabel}
                          {p.status !== "Active" && " · מושהה"}
                        </span>
                      </button>
                    </TableCell>
                    <TableCell className="py-1.5">
                      <RecipientPicker
                        projectId={p.id}
                        value={s.recipients}
                        onChange={(recipients) =>
                          onChange(p.id, { ...s, recipients })
                        }
                      />
                    </TableCell>
                    {WA_EVENTS.map((ev) => (
                      <TableCell key={ev.id} className="py-1.5">
                        <Switch
                          checked={s.events[ev.id]}
                          onChange={(v) => setEventFor(p.id, ev.id, v)}
                          label={`${ev.label} · ${p.name}`}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        <section
          aria-label="תצוגת הודעה"
          className="space-y-3 rounded-lg border border-border bg-card p-3 lg:sticky lg:top-0"
        >
          <div>
            <p className="text-[12.5px] font-medium">ההודעה שתצא</p>
            <p className="truncate text-[10.5px] text-muted-foreground">
              {project?.name}
            </p>
          </div>

          <div className="flex gap-1" role="group" aria-label="סוג הודעה">
            {WA_EVENTS.map((ev) => (
              <button
                key={ev.id}
                type="button"
                aria-pressed={event === ev.id}
                onClick={() => setEvent(ev.id)}
                className={cn(
                  "rounded-md border px-2 py-0.5 text-[11px] transition-colors",
                  event === ev.id
                    ? "border-brand/40 bg-brand/15 text-fg"
                    : "border-border text-muted-foreground hover:bg-muted/50",
                )}
              >
                {ev.label}
              </button>
            ))}
          </div>

          {entry && !blocked && (
            <WhatsAppSend
              key={`${selectedId}-${event}-${replay}-${guideReplay}`}
              send={{ key: replay, event, entry, to }}
            />
          )}
          {blocked && (
            <p className="rounded-md border border-dashed border-ink-600 px-3 py-6 text-center text-[11.5px] text-muted-foreground">
              {blocked}
            </p>
          )}

          <Button
            size="sm"
            variant="outline"
            disabled={blocked !== null}
            onClick={() => setReplay((r) => r + 1)}
            className="w-full"
          >
            <Send className="size-3.5" />
            שליחה לדוגמה
          </Button>
        </section>
      </div>
    </div>
  );
}
