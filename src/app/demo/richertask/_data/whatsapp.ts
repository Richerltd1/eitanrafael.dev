import {
  STATUS_LABEL,
  personById,
  projectById,
  type WeeklyEntry,
} from "./fixtures";

/**
 * WhatsApp notifications, as the real RicherTask sends them.
 *
 * The two template bodies below are copied verbatim from the approved Meta
 * templates the production app sends through HookMyApp
 * (richertask_task_assigned_v3 and richertask_task_status_v3). Only the values
 * that fill {{1}}–{{3}} are synthetic, like everything else in this demo.
 *
 * There is no approved template for the weekly summary, so it exists here only
 * as a setting: the demo never shows a message it would have to invent.
 */

export type WaEvent = "assigned" | "done" | "weekly";
/** Events that have a real template and can be shown being sent. */
export type WaSendable = Exclude<WaEvent, "weekly">;

export const WA_EVENTS: { id: WaEvent; label: string; to: string }[] = [
  { id: "assigned", label: "משימה הוקצתה", to: "לאחראי על המשימה" },
  { id: "done", label: "משימה הושלמה", to: "לנמעני הפרויקט" },
  { id: "weekly", label: "סיכום שבועי", to: "לנמעני הפרויקט" },
];

export const TEMPLATES: Record<WaSendable, { name: string; body: string }> = {
  assigned: {
    name: "richertask_task_assigned_v3",
    body: "RicherTask\n\nהוקצתה לך משימה חדשה\n\nמשימה: {{1}}\n\nפרויקט: {{2}}\n\nתאריך יעד: {{3}}\n\nלפתיחת המשימה לחצו על הכפתור למטה.",
  },
  done: {
    name: "richertask_task_status_v3",
    body: "RicherTask\n\nסטטוס המשימה עודכן\n\nמשימה: {{1}}\n\nסטטוס חדש: {{2}}\n\nלפתיחת המשימה לחצו על הכפתור למטה.",
  },
};

/** The template's URL button. In production it links to the task itself. */
export const TEMPLATE_BUTTON = "פתיחת המשימה";

export type ProjectNotify = {
  /** Person ids. Used for task-done messages (the assignee gets "assigned"). */
  recipients: string[];
  events: Record<WaEvent, boolean>;
};

const on = (assigned: boolean, done: boolean, weekly: boolean) => ({
  assigned,
  done,
  weekly,
});

/** Deliberately uneven, so the per-project switches visibly matter. */
export const DEFAULT_NOTIFY: Record<string, ProjectNotify> = {
  "pr-mkt-campaign": { recipients: ["p-noa", "p-shira"], events: on(true, true, true) },
  "pr-mkt-content": { recipients: ["p-shira"], events: on(true, true, false) },
  "pr-sales-track": { recipients: ["p-yuval", "p-alon"], events: on(true, true, true) },
  "pr-sales-conv": { recipients: ["p-alon"], events: on(true, false, false) },
  "pr-ait-crm": { recipients: ["p-daniel", "p-hila"], events: on(true, true, false) },
  "pr-ait-portal": { recipients: ["p-hila", "p-daniel"], events: on(true, true, true) },
  "pr-ait-sop": { recipients: ["p-hila"], events: on(false, true, false) },
  "pr-comm-onboarding": { recipients: ["p-ori", "p-tamar"], events: on(true, true, true) },
  "pr-comm-events": { recipients: ["p-tamar"], events: on(true, true, false) },
  "pr-crm-response": { recipients: ["p-maya", "p-roi"], events: on(true, true, true) },
};

/** Synthetic numbers, masked the way the real settings screen shows them. */
const PHONES: Record<string, string> = {
  "p-noa": "052-•••-••31",
  "p-shira": "054-•••-••08",
  "p-yuval": "050-•••-••72",
  "p-alon": "053-•••-••45",
  "p-daniel": "052-•••-••19",
  "p-hila": "054-•••-••63",
  "p-ori": "050-•••-••27",
  "p-tamar": "058-•••-••90",
  "p-roi": "052-•••-••54",
  "p-maya": "054-•••-••36",
};

export function maskedPhone(personId: string): string {
  return PHONES[personId] ?? "—";
}

/** DD/MM/YYYY, the format the production sender uses for {{3}}. */
function fullDate(weekStart: string, day: number): string {
  const d = new Date(`${weekStart}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + day);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
}

export function messageBody(event: WaSendable, entry: WeeklyEntry): string {
  const vars =
    event === "assigned"
      ? [
          entry.title,
          projectById(entry.projectId)?.name ?? "",
          fullDate(entry.weekStart, entry.day),
        ]
      : [entry.title, STATUS_LABEL.completed];
  return TEMPLATES[event].body.replace(
    /\{\{(\d)\}\}/g,
    (_, i: string) => vars[Number(i) - 1] ?? "",
  );
}

/** Who a message goes to, per the rule shown next to each switch. */
export function recipientsFor(
  event: WaSendable,
  entry: WeeklyEntry,
  notify: ProjectNotify,
): string[] {
  const ids = event === "assigned" ? [entry.assigneeId] : notify.recipients;
  return ids.filter((id) => personById(id) !== undefined);
}

export type WaSend = {
  /** Bumped on every send so the animation replays. */
  key: number;
  event: WaSendable;
  entry: WeeklyEntry;
  to: string[];
};
