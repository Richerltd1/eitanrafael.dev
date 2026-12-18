/**
 * Synthetic fixtures for the RicherTask demo.
 *
 * Every workspace, project, person, task and note below is invented. The shape
 * mirrors the real app (weekly_tasks joined onto tasks / projects / profiles),
 * the vocabulary is the real app's vocabulary, but no production row is copied.
 */

export type Priority = "High" | "Medium" | "Low";

export type WeeklyStatus =
  "planned" | "in_progress" | "completed" | "not_completed" | "carried_over";

export type Department =
  "Marketing" | "Sales" | "AIT" | "Community_Product" | "Customer_Relations";

export type Person = {
  id: string;
  name: string;
  initials: string;
  title: string;
  department: Department;
};

export type Workspace = {
  id: string;
  name: string;
  department: Department;
  departmentLabel: string;
};

export type Project = {
  id: string;
  workspaceId: string;
  name: string;
  status: "Active" | "On Hold" | "Completed";
};

export type Note = {
  id: string;
  author: string;
  text: string;
  at: string;
};

export type WeeklyEntry = {
  /** weekly_tasks.id */
  id: string;
  /** tasks.id — stable across weeks, which is what makes a carry-over traceable */
  taskId: string;
  /** weekly_tasks.week_start — always a Sunday, yyyy-MM-dd */
  weekStart: string;
  /** 0 = ראשון … 4 = חמישי. The planning week is five working days. */
  day: number;
  title: string;
  description: string;
  workspaceId: string;
  projectId: string;
  assigneeId: string;
  priority: Priority;
  status: WeeklyStatus;
  notes: Note[];
  checklist?: { done: number; total: number };
  /** Linked key results, as titles */
  krs?: string[];
  /** week_start this task arrived from, when it was carried over */
  carriedFrom?: string;
  /** week_start this task was pushed to, when it left */
  carriedTo?: string;
};

/* ------------------------------------------------------------------ calendar */

const DAY_MS = 86_400_000;

/** dd/MM for a given day index inside a planning week. UTC-only, so server and
 *  client always agree — a locale-formatted date here would hydrate mismatched. */
export function dayDate(weekStart: string, day: number): string {
  const base = new Date(`${weekStart}T00:00:00Z`).getTime();
  const d = new Date(base + day * DAY_MS);
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}`;
}

const MONTHS = [
  "ינואר",
  "פברואר",
  "מרץ",
  "אפריל",
  "מאי",
  "יוני",
  "יולי",
  "אוגוסט",
  "ספטמבר",
  "אוקטובר",
  "נובמבר",
  "דצמבר",
] as const;

/** Written the way the real app's week picker writes it: "2 אוגוסט - 6 אוגוסט 2026". */
export function weekRange(weekStart: string): string {
  const base = new Date(`${weekStart}T00:00:00Z`).getTime();
  const from = new Date(base);
  const to = new Date(base + 4 * DAY_MS);
  const day = (d: Date) => `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
  return `${day(from)} - ${day(to)} ${to.getUTCFullYear()}`;
}

/** The week's deadline is Friday 00:00, i.e. the end of Thursday. */
export function deadlineDate(weekStart: string): string {
  return dayDate(weekStart, 4);
}

export const DAY_NAMES = ["ראשון", "שני", "שלישי", "רביעי", "חמישי"] as const;
export const DAY_SHORT = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳"] as const;

export type Week = {
  start: string;
  relative: string;
  /** relative index against the current week */
  offset: number;
};

export const WEEKS: Week[] = [
  { start: "2026-07-26", relative: "שבוע שעבר", offset: -1 },
  { start: "2026-08-02", relative: "השבוע", offset: 0 },
  { start: "2026-08-09", relative: "שבוע הבא", offset: 1 },
  { start: "2026-08-16", relative: "עוד שבועיים", offset: 2 },
];

export const CURRENT_WEEK = "2026-08-02";
/** Wednesday, 05/08/2026 — the demo is frozen mid-week on purpose, so the board
 *  carries real overdue rows instead of a clean slate. */
export const TODAY_DAY = 3;
export const TODAY_LABEL = "יום רביעי 05/08/2026";
export const DEADLINE_COUNTDOWN = "יום ו-13 שעות";

export function weekOf(start: string): Week | undefined {
  return WEEKS.find((w) => w.start === start);
}

export function nextWeekOf(start: string): string | undefined {
  const i = WEEKS.findIndex((w) => w.start === start);
  return i >= 0 && i < WEEKS.length - 1 ? WEEKS[i + 1].start : undefined;
}

/* -------------------------------------------------------------------- labels */

export const STATUS_LABEL: Record<WeeklyStatus, string> = {
  planned: "מתוכנן",
  in_progress: "בתהליך",
  completed: "הושלם",
  not_completed: "לא הושלם",
  carried_over: "הועבר",
};

export const STATUS_ORDER: WeeklyStatus[] = [
  "planned",
  "in_progress",
  "completed",
  "not_completed",
  "carried_over",
];

/** Section titles differ from chip labels in the real app, so keep both. */
export const STATUS_SECTION: Record<WeeklyStatus, string> = {
  planned: "מתוכנן",
  in_progress: "בתהליך",
  completed: "הושלם",
  not_completed: "לא הושלם",
  carried_over: "הועבר לשבוע הבא",
};

export const STATUS_TONE: Record<
  WeeklyStatus,
  { text: string; chip: string; dot: string; bar: string }
> = {
  planned: {
    text: "text-info",
    chip: "border-info/25 bg-info/10 text-info",
    dot: "bg-info",
    bar: "bg-info",
  },
  in_progress: {
    text: "text-warn",
    chip: "border-warn/30 bg-warn/10 text-warn",
    dot: "bg-warn",
    bar: "bg-warn",
  },
  completed: {
    text: "text-healthy",
    chip: "border-healthy/30 bg-healthy/10 text-healthy",
    dot: "bg-healthy",
    bar: "bg-healthy",
  },
  not_completed: {
    text: "text-fault",
    chip: "border-fault/30 bg-fault/10 text-fault",
    dot: "bg-fault",
    bar: "bg-fault",
  },
  carried_over: {
    text: "text-carried",
    chip: "border-carried/25 bg-carried/10 text-carried",
    dot: "bg-carried",
    bar: "bg-carried",
  },
};

export const PRIORITY_LABEL: Record<Priority, string> = {
  High: "גבוהה",
  Medium: "בינונית",
  Low: "נמוכה",
};

export const PRIORITY_TONE: Record<Priority, string> = {
  High: "border-fault/30 bg-fault/10 text-fault",
  Medium: "border-warn/30 bg-warn/10 text-warn",
  Low: "border-info/25 bg-info/10 text-info",
};

/* ------------------------------------------------------------------- estate  */

export const WORKSPACES: Workspace[] = [
  {
    id: "ws-mkt",
    name: "שיווק ותוכן",
    department: "Marketing",
    departmentLabel: "שיווק",
  },
  {
    id: "ws-sales",
    name: "מכירות ורישום",
    department: "Sales",
    departmentLabel: "מכירות",
  },
  {
    id: "ws-ait",
    name: "AIT — מערכות ואוטומציה",
    department: "AIT",
    departmentLabel: "טכנולוגיה",
  },
  {
    id: "ws-comm",
    name: "קהילה ומוצר",
    department: "Community_Product",
    departmentLabel: "קהילה ומוצר",
  },
  {
    id: "ws-crm",
    name: "שירות לקוחות",
    department: "Customer_Relations",
    departmentLabel: "שירות לקוחות",
  },
];

export const PROJECTS: Project[] = [
  {
    id: "pr-mkt-campaign",
    workspaceId: "ws-mkt",
    name: "קמפיין רישום — מחזור אביב",
    status: "Active",
  },
  {
    id: "pr-mkt-content",
    workspaceId: "ws-mkt",
    name: "מרכז תוכן — בלוג ולינקדאין",
    status: "Active",
  },
  {
    id: "pr-sales-track",
    workspaceId: "ws-sales",
    name: "מסלול Data Analyst — מחזור 14",
    status: "Active",
  },
  {
    id: "pr-sales-conv",
    workspaceId: "ws-sales",
    name: "שיפור המרות בשיחות ייעוץ",
    status: "Active",
  },
  {
    id: "pr-ait-crm",
    workspaceId: "ws-ait",
    name: "אוטומציית CRM — פיירברי",
    status: "Active",
  },
  {
    id: "pr-ait-portal",
    workspaceId: "ws-ait",
    name: "שדרוג פורטל הסטודנטים",
    status: "Active",
  },
  {
    id: "pr-ait-sop",
    workspaceId: "ws-ait",
    name: "מסד״פים ותיעוד תפעולי",
    status: "On Hold",
  },
  {
    id: "pr-comm-onboarding",
    workspaceId: "ws-comm",
    name: "אונבורדינג סטודנטים חדשים",
    status: "Active",
  },
  {
    id: "pr-comm-events",
    workspaceId: "ws-comm",
    name: "אירועי קהילה — מיטאפ אוגוסט",
    status: "Active",
  },
  {
    id: "pr-crm-response",
    workspaceId: "ws-crm",
    name: "מוקד שירות — זמני תגובה",
    status: "Active",
  },
];

export const PEOPLE: Person[] = [
  {
    id: "p-noa",
    name: "נועה בר-לב",
    initials: "נב",
    title: "סגנית נשיא שיווק",
    department: "Marketing",
  },
  {
    id: "p-shira",
    name: "שירה מנשה",
    initials: "שמ",
    title: "מנהלת תוכן",
    department: "Marketing",
  },
  {
    id: "p-yuval",
    name: "יובל אדרי",
    initials: "יא",
    title: "מנהל מחלקת מכירות",
    department: "Sales",
  },
  {
    id: "p-alon",
    name: "אלון גבאי",
    initials: "אג",
    title: "יועץ רישום",
    department: "Sales",
  },
  {
    id: "p-daniel",
    name: "דניאל חורי",
    initials: "דח",
    title: "מהנדס אוטומציה",
    department: "AIT",
  },
  {
    id: "p-hila",
    name: "הילה נחמיאס",
    initials: "הנ",
    title: "אנליסטית נתונים",
    department: "AIT",
  },
  {
    id: "p-ori",
    name: "אורי פלד",
    initials: "אפ",
    title: "מנהל מוצר",
    department: "Community_Product",
  },
  {
    id: "p-tamar",
    name: "תמר זילבר",
    initials: "תז",
    title: "רכזת קהילה",
    department: "Community_Product",
  },
  {
    id: "p-roi",
    name: "רועי אבידן",
    initials: "רא",
    title: "נציג שירות בכיר",
    department: "Customer_Relations",
  },
  {
    id: "p-maya",
    name: "מאיה טולדנו",
    initials: "מט",
    title: "רכזת מוקד",
    department: "Customer_Relations",
  },
];

export const SIGNED_IN = PEOPLE[0];

export function personById(id: string): Person | undefined {
  return PEOPLE.find((p) => p.id === id);
}

export function projectById(id: string): Project | undefined {
  return PROJECTS.find((p) => p.id === id);
}

export function workspaceById(id: string): Workspace | undefined {
  return WORKSPACES.find((w) => w.id === id);
}

/* -------------------------------------------------------------- weekly plan  */

export const WEEKLY_ENTRIES: WeeklyEntry[] = [
  /* ---------------------------- שבוע שעבר — 26/07 ---------------------------- */
  {
    id: "wt-1001",
    taskId: "t-410",
    weekStart: "2026-07-26",
    day: 0,
    title: "לסיים אפיון מסך התכנון השבועי לנייד",
    description: "מסך מוקטן לשלושה גדלים, כולל מצב לא-מקוון לרכזות בשטח.",
    workspaceId: "ws-ait",
    projectId: "pr-ait-portal",
    assigneeId: "p-daniel",
    priority: "High",
    status: "completed",
    notes: [],
  },
  {
    id: "wt-1002",
    taskId: "t-411",
    weekStart: "2026-07-26",
    day: 1,
    title: "לנקות 312 רשומות כפולות בפיירברי",
    description: "מיזוג לפי טלפון מנורמל, עם דוח לפני-אחרי לסגנית הנשיא.",
    workspaceId: "ws-ait",
    projectId: "pr-ait-crm",
    assigneeId: "p-daniel",
    priority: "Medium",
    status: "completed",
    notes: [],
  },
  {
    id: "wt-1003",
    taskId: "t-388",
    weekStart: "2026-07-26",
    day: 2,
    title: "לתעד מסד״פ: העברת ליד בין יועצים",
    description: "מי מעביר, מתי, ומה קורה לתזכורות שנשארו על היועץ הקודם.",
    workspaceId: "ws-ait",
    projectId: "pr-ait-sop",
    assigneeId: "p-hila",
    priority: "Low",
    status: "carried_over",
    carriedTo: "2026-08-02",
    notes: [
      {
        id: "n-9001",
        author: "נועה בר-לב",
        text: "נדחה בגלל הבקרה של סוף המחזור. להעביר לשבוע הבא ולא להוריד עדיפות.",
        at: "30/07 16:42",
      },
    ],
  },
  {
    id: "wt-1004",
    taskId: "t-402",
    weekStart: "2026-07-26",
    day: 2,
    title: "להעביר 40 לידים קרים לרצף מסרים חדש",
    description: "לידים משבועיים אחורה שלא נענו לשתי שיחות.",
    workspaceId: "ws-sales",
    projectId: "pr-sales-conv",
    assigneeId: "p-alon",
    priority: "Medium",
    status: "carried_over",
    carriedTo: "2026-08-02",
    notes: [],
  },
  {
    id: "wt-1005",
    taskId: "t-405",
    weekStart: "2026-07-26",
    day: 3,
    title: "לסכם 22 שיחות ייעוץ ולעדכן סטטוסים",
    description: "כל שיחה מסתיימת בסטטוס ובתאריך המשך, בלי שדות ריקים.",
    workspaceId: "ws-sales",
    projectId: "pr-sales-track",
    assigneeId: "p-yuval",
    priority: "High",
    status: "completed",
    notes: [],
  },
  {
    id: "wt-1006",
    taskId: "t-396",
    weekStart: "2026-07-26",
    day: 3,
    title: "לצלם 2 סרטוני עדות בוגרים",
    description: "בוגרי מחזור 11, עד 45 שניות, אנכי לרילס.",
    workspaceId: "ws-mkt",
    projectId: "pr-mkt-content",
    assigneeId: "p-shira",
    priority: "Medium",
    status: "not_completed",
    notes: [
      {
        id: "n-9002",
        author: "נועה בר-לב",
        text: "הבוגרים ביטלו יומיים לפני. לתאם מחדש ולא לפתוח מחדש את אותה משימה.",
        at: "31/07 09:15",
      },
    ],
  },
  {
    id: "wt-1007",
    taskId: "t-399",
    weekStart: "2026-07-26",
    day: 4,
    title: "להריץ סקר שביעות רצון למחזור 12",
    description: "6 שאלות, שליחה בוואטסאפ, תזכורת אחת בלבד.",
    workspaceId: "ws-comm",
    projectId: "pr-comm-onboarding",
    assigneeId: "p-tamar",
    priority: "Medium",
    status: "completed",
    notes: [],
    checklist: { done: 4, total: 4 },
  },

  /* ------------------------------ השבוע — 02/08 ------------------------------ */
  {
    id: "wt-2001",
    taskId: "t-431",
    weekStart: "2026-08-02",
    day: 0,
    title: "לסגור מודעות רימרקטינג למחזור אביב",
    description: "שני קהלים: נרשמים שלא השלימו טופס, ומבקרי דף המסלול.",
    workspaceId: "ws-mkt",
    projectId: "pr-mkt-campaign",
    assigneeId: "p-noa",
    priority: "High",
    status: "completed",
    notes: [],
    krs: ["KR2 · 120 נרשמים למחזור אביב"],
  },
  {
    id: "wt-2002",
    taskId: "t-433",
    weekStart: "2026-08-02",
    day: 0,
    title: "לסיים 12 שיחות ייעוץ שנשארו מיום חמישי",
    description: "כל השיחות שלא נענו לפני סגירת השבוע הקודם.",
    workspaceId: "ws-sales",
    projectId: "pr-sales-track",
    assigneeId: "p-yuval",
    priority: "High",
    status: "completed",
    notes: [],
    checklist: { done: 12, total: 12 },
  },
  {
    id: "wt-2003",
    taskId: "t-388",
    weekStart: "2026-08-02",
    day: 0,
    title: "לתעד מסד״פ: העברת ליד בין יועצים",
    description: "מי מעביר, מתי, ומה קורה לתזכורות שנשארו על היועץ הקודם.",
    workspaceId: "ws-ait",
    projectId: "pr-ait-sop",
    assigneeId: "p-hila",
    priority: "Low",
    status: "not_completed",
    carriedFrom: "2026-07-26",
    notes: [
      {
        id: "n-9003",
        author: "נועה בר-לב",
        text: "שבוע שני שהמשימה נדחית. אם אין זמן — לפצל לשני שלבים ולסגור את הראשון.",
        at: "04/08 11:20",
      },
    ],
  },
  {
    id: "wt-2004",
    taskId: "t-436",
    weekStart: "2026-08-02",
    day: 0,
    title: "לעדכן את לוח הבקרה של מוקד השירות",
    description: "פילוח לפי סיבת פנייה, כולל זמן תגובה ראשון.",
    workspaceId: "ws-crm",
    projectId: "pr-crm-response",
    assigneeId: "p-maya",
    priority: "Medium",
    status: "completed",
    notes: [],
  },
  {
    id: "wt-2005",
    taskId: "t-438",
    weekStart: "2026-08-02",
    day: 1,
    title: "לכתוב 3 פוסטים ללינקדאין על מסלול Data Analyst",
    description: "זווית תעסוקה: מה עושה אנליסט ביום עבודה רגיל.",
    workspaceId: "ws-mkt",
    projectId: "pr-mkt-content",
    assigneeId: "p-shira",
    priority: "Medium",
    status: "completed",
    notes: [],
    checklist: { done: 3, total: 3 },
  },
  {
    id: "wt-2006",
    taskId: "t-440",
    weekStart: "2026-08-02",
    day: 1,
    title: "לתקן מיפוי השדה ״מקור ליד״ באוטומציית ההרשמה",
    description:
      "טופס האתר שולח תווית במקום מזהה, ולכן 30% מהלידים נכנסים כ״אחר״.",
    workspaceId: "ws-ait",
    projectId: "pr-ait-crm",
    assigneeId: "p-daniel",
    priority: "High",
    status: "in_progress",
    notes: [
      {
        id: "n-9004",
        author: "נועה בר-לב",
        text: "זה חוסם את דוח הקמפיין. עדיפות ראשונה לפני כל שאר האוטומציות.",
        at: "03/08 08:50",
      },
      {
        id: "n-9005",
        author: "אורי פלד",
        text: "יש 41 לידים היסטוריים שצריך למפות אחורה — לא לשכוח אותם.",
        at: "04/08 15:05",
      },
    ],
    checklist: { done: 3, total: 5 },
    krs: ["KR1 · 95% לידים עם מקור מזוהה"],
  },
  {
    id: "wt-2007",
    taskId: "t-402",
    weekStart: "2026-08-02",
    day: 1,
    title: "להעביר 40 לידים קרים לרצף מסרים חדש",
    description: "לידים משבועיים אחורה שלא נענו לשתי שיחות.",
    workspaceId: "ws-sales",
    projectId: "pr-sales-conv",
    assigneeId: "p-alon",
    priority: "Medium",
    status: "not_completed",
    carriedFrom: "2026-07-26",
    notes: [],
  },
  {
    id: "wt-2008",
    taskId: "t-442",
    weekStart: "2026-08-02",
    day: 1,
    title: "לאשר 8 טפסי מלגה שממתינים לבדיקה",
    description: "בדיקת זכאות מול מסמכים, כולל שני מקרים גבוליים.",
    workspaceId: "ws-sales",
    projectId: "pr-sales-track",
    assigneeId: "p-yuval",
    priority: "High",
    status: "completed",
    notes: [],
    checklist: { done: 8, total: 8 },
  },
  {
    id: "wt-2009",
    taskId: "t-445",
    weekStart: "2026-08-02",
    day: 2,
    title: "לעדכן תסריט שיחה — התנגדות ״יקר לי״",
    description: "לשלב את פריסת התשלומים החדשה ואת מסלול המלגה החלקית.",
    workspaceId: "ws-sales",
    projectId: "pr-sales-conv",
    assigneeId: "p-alon",
    priority: "Medium",
    status: "in_progress",
    notes: [],
  },
  {
    id: "wt-2010",
    taskId: "t-447",
    weekStart: "2026-08-02",
    day: 2,
    title: "להוסיף התראת כפילויות ללידים בפיירברי",
    description: "בדיקה על טלפון מנורמל בזמן יצירה, עם התראה ליועץ המקורי.",
    workspaceId: "ws-ait",
    projectId: "pr-ait-crm",
    assigneeId: "p-daniel",
    priority: "High",
    status: "in_progress",
    notes: [],
    krs: ["KR1 · 95% לידים עם מקור מזוהה"],
  },
  {
    id: "wt-2011",
    taskId: "t-449",
    weekStart: "2026-08-02",
    day: 2,
    title: "לתאם מיטאפ אוגוסט — אישור מקום וכיבוד",
    description: "80 מקומות, שני מרצים חיצוניים, הרשמה דרך הפורטל.",
    workspaceId: "ws-comm",
    projectId: "pr-comm-events",
    assigneeId: "p-tamar",
    priority: "Medium",
    status: "completed",
    notes: [],
  },
  {
    id: "wt-2012",
    taskId: "t-451",
    weekStart: "2026-08-02",
    day: 2,
    title: "לסיים בדיקת נגישות בפורטל הסטודנטים",
    description: "ניגודיות, ניווט מקלדת וקוראי מסך בעברית על 6 מסכים.",
    workspaceId: "ws-ait",
    projectId: "pr-ait-portal",
    assigneeId: "p-hila",
    priority: "Medium",
    status: "not_completed",
    notes: [
      {
        id: "n-9006",
        author: "אורי פלד",
        text: "נשארו 2 מסכים. לסגור עד חמישי כדי לא לעכב את גרסת אוגוסט.",
        at: "04/08 17:30",
      },
    ],
    checklist: { done: 4, total: 6 },
  },
  {
    id: "wt-2013",
    taskId: "t-453",
    weekStart: "2026-08-02",
    day: 3,
    title: "לעדכן דף נחיתה — טופס רישום מקוצר",
    description: "מ-9 שדות ל-4, השאר נאספים בשיחת הייעוץ.",
    workspaceId: "ws-mkt",
    projectId: "pr-mkt-campaign",
    assigneeId: "p-shira",
    priority: "Medium",
    status: "in_progress",
    notes: [],
    krs: ["KR2 · 120 נרשמים למחזור אביב"],
  },
  {
    id: "wt-2014",
    taskId: "t-455",
    weekStart: "2026-08-02",
    day: 3,
    title: "לבנות דוח נשירה שבועי לפי מסלול",
    description: "נשירה בין שיחת ייעוץ להרשמה, פילוח לפי מסלול ויועץ.",
    workspaceId: "ws-ait",
    projectId: "pr-ait-portal",
    assigneeId: "p-hila",
    priority: "Medium",
    status: "planned",
    notes: [],
    krs: ["KR3 · נשירה מתחת ל-18%"],
  },
  {
    id: "wt-2015",
    taskId: "t-457",
    weekStart: "2026-08-02",
    day: 3,
    title: "לעבור על 15 שיחות אונבורדינג של מחזור 13",
    description: "שיחת חודש ראשון: התאמת מסלול, עומס ותמיכה טכנית.",
    workspaceId: "ws-comm",
    projectId: "pr-comm-onboarding",
    assigneeId: "p-ori",
    priority: "High",
    status: "in_progress",
    notes: [],
    checklist: { done: 9, total: 15 },
  },
  {
    id: "wt-2016",
    taskId: "t-459",
    weekStart: "2026-08-02",
    day: 3,
    title: "להחזיר תשובה ל-6 פניות שירות פתוחות מעל 48 שעות",
    description: "שלוש פניות חיוב, שתי בקשות הקפאה ואחת החלפת מסלול.",
    workspaceId: "ws-crm",
    projectId: "pr-crm-response",
    assigneeId: "p-roi",
    priority: "High",
    status: "planned",
    notes: [
      {
        id: "n-9007",
        author: "נועה בר-לב",
        text: "פניות חיוב קודם. אם צריך אישור מהנהלה — לסמן אותי ולא לחכות.",
        at: "05/08 09:05",
      },
    ],
    krs: ["KR4 · זמן תגובה ראשון מתחת ל-15 דק׳"],
  },
  {
    id: "wt-2017",
    taskId: "t-461",
    weekStart: "2026-08-02",
    day: 3,
    title: "לסנכרן מחירון מסלולים עם מערכת החיוב",
    description: "שינוי מחירי מחזור אביב עוד לא עבר לחיוב.",
    workspaceId: "ws-ait",
    projectId: "pr-ait-crm",
    assigneeId: "p-daniel",
    priority: "Low",
    status: "planned",
    notes: [],
  },
  {
    id: "wt-2018",
    taskId: "t-463",
    weekStart: "2026-08-02",
    day: 4,
    title: "לסגור סיכום שבועי לשיווק ולשלוח לנשיאות",
    description: "יעדים, פערים והחלטות שנדרשות לשבוע הבא.",
    workspaceId: "ws-mkt",
    projectId: "pr-mkt-campaign",
    assigneeId: "p-noa",
    priority: "High",
    status: "planned",
    notes: [],
    krs: ["KR2 · 120 נרשמים למחזור אביב"],
  },
  {
    id: "wt-2019",
    taskId: "t-465",
    weekStart: "2026-08-02",
    day: 4,
    title: "להעביר הדרכת צוות על לוח התכנון השבועי",
    description: "45 דקות, דגש על העברת משימה לשבוע הבא במקום מחיקה.",
    workspaceId: "ws-comm",
    projectId: "pr-comm-onboarding",
    assigneeId: "p-ori",
    priority: "Medium",
    status: "planned",
    notes: [],
  },
  {
    id: "wt-2020",
    taskId: "t-467",
    weekStart: "2026-08-02",
    day: 4,
    title: "לבדוק 3 מסד״פים שממתינים לאישור סגנית נשיא",
    description: "הרשמה, החזרים והעברת ליד — כולם בגרסה שנייה.",
    workspaceId: "ws-ait",
    projectId: "pr-ait-sop",
    assigneeId: "p-hila",
    priority: "Low",
    status: "planned",
    notes: [],
  },
  {
    id: "wt-2021",
    taskId: "t-469",
    weekStart: "2026-08-02",
    day: 4,
    title: "לתייג 120 שיחות מוקד לפי סיבת פנייה",
    description: "בסיס לפילוח החדש בלוח הבקרה של השירות.",
    workspaceId: "ws-crm",
    projectId: "pr-crm-response",
    assigneeId: "p-maya",
    priority: "Medium",
    status: "planned",
    notes: [],
    checklist: { done: 45, total: 120 },
  },
  {
    id: "wt-2022",
    taskId: "t-471",
    weekStart: "2026-08-02",
    day: 4,
    title: "לפרסם קול קורא למנטורים למחזור אביב",
    description: "12 מנטורים, שעה בשבועיים, מתוך בוגרי המסלולים הטכנולוגיים.",
    workspaceId: "ws-comm",
    projectId: "pr-comm-events",
    assigneeId: "p-tamar",
    priority: "Low",
    status: "carried_over",
    carriedTo: "2026-08-09",
    notes: [],
  },

  /* ---------------------------- שבוע הבא — 09/08 ---------------------------- */
  {
    id: "wt-3001",
    taskId: "t-471",
    weekStart: "2026-08-09",
    day: 1,
    title: "לפרסם קול קורא למנטורים למחזור אביב",
    description: "12 מנטורים, שעה בשבועיים, מתוך בוגרי המסלולים הטכנולוגיים.",
    workspaceId: "ws-comm",
    projectId: "pr-comm-events",
    assigneeId: "p-tamar",
    priority: "Low",
    status: "planned",
    carriedFrom: "2026-08-02",
    notes: [],
  },
  {
    id: "wt-3002",
    taskId: "t-473",
    weekStart: "2026-08-09",
    day: 0,
    title: "להשיק קמפיין וידאו למסלול Data Analyst",
    description: "שלוש גרסאות קריאייטיב, תקציב פתיחה 4,500 ₪.",
    workspaceId: "ws-mkt",
    projectId: "pr-mkt-campaign",
    assigneeId: "p-noa",
    priority: "High",
    status: "planned",
    notes: [],
    krs: ["KR2 · 120 נרשמים למחזור אביב"],
  },
  {
    id: "wt-3003",
    taskId: "t-475",
    weekStart: "2026-08-09",
    day: 1,
    title: "לחבר את טופס הרישום החדש לאוטומציית ההרשמה",
    description: "4 שדות בלבד, כולל מקור ליד מזוהה מהקמפיין.",
    workspaceId: "ws-ait",
    projectId: "pr-ait-crm",
    assigneeId: "p-daniel",
    priority: "High",
    status: "planned",
    notes: [],
    krs: ["KR1 · 95% לידים עם מקור מזוהה"],
  },
  {
    id: "wt-3004",
    taskId: "t-477",
    weekStart: "2026-08-09",
    day: 2,
    title: "לאמן את צוות המכירות על דוח הנשירה החדש",
    description: "איך קוראים את הדוח ומה עושים עם יועץ שחורג מהיעד.",
    workspaceId: "ws-sales",
    projectId: "pr-sales-track",
    assigneeId: "p-yuval",
    priority: "Medium",
    status: "planned",
    notes: [],
  },
  {
    id: "wt-3005",
    taskId: "t-479",
    weekStart: "2026-08-09",
    day: 2,
    title: "לפתוח 3 קבוצות אונבורדינג למחזור 14",
    description: "קבוצה לכל מסלול, כולל רכז אחראי ולוח מפגשים.",
    workspaceId: "ws-comm",
    projectId: "pr-comm-onboarding",
    assigneeId: "p-ori",
    priority: "High",
    status: "planned",
    notes: [],
  },
  {
    id: "wt-3006",
    taskId: "t-481",
    weekStart: "2026-08-09",
    day: 3,
    title: "לצמצם זמן תגובה ראשון מתחת ל-15 דקות",
    description: "ניתוב אוטומטי לפי סיבת פנייה, ותורנות בוקר קבועה.",
    workspaceId: "ws-crm",
    projectId: "pr-crm-response",
    assigneeId: "p-roi",
    priority: "High",
    status: "planned",
    notes: [],
    krs: ["KR4 · זמן תגובה ראשון מתחת ל-15 דק׳"],
  },
  {
    id: "wt-3007",
    taskId: "t-483",
    weekStart: "2026-08-09",
    day: 4,
    title: "לעדכן את מסד״פ ההרשמה לפי הטופס החדש",
    description: "כולל מה קורה כשליד ממלא טופס פעמיים.",
    workspaceId: "ws-ait",
    projectId: "pr-ait-sop",
    assigneeId: "p-hila",
    priority: "Low",
    status: "planned",
    notes: [],
  },

  /* --------------------------- עוד שבועיים — 16/08 --------------------------- */
  {
    id: "wt-4001",
    taskId: "t-491",
    weekStart: "2026-08-16",
    day: 0,
    title: "לפתוח רישום למחזור קיץ באתר",
    description: "דף מסלול, טופס וקמפיין תמיכה — הכל באותו יום.",
    workspaceId: "ws-mkt",
    projectId: "pr-mkt-campaign",
    assigneeId: "p-noa",
    priority: "Medium",
    status: "planned",
    notes: [],
  },
  {
    id: "wt-4002",
    taskId: "t-493",
    weekStart: "2026-08-16",
    day: 2,
    title: "למחוק אינטגרציות שלא בשימוש מפיירברי",
    description: "שבע אינטגרציות ללא הרצה מעל 90 יום.",
    workspaceId: "ws-ait",
    projectId: "pr-ait-crm",
    assigneeId: "p-daniel",
    priority: "Low",
    status: "planned",
    notes: [],
  },
  {
    id: "wt-4003",
    taskId: "t-495",
    weekStart: "2026-08-16",
    day: 4,
    title: "להעביר בקרה שבועית עם סגני הנשיא",
    description: "אחוזי השלמה לפי מחלקה, וכל משימה שהועברה יותר מפעם אחת.",
    workspaceId: "ws-comm",
    projectId: "pr-comm-onboarding",
    assigneeId: "p-ori",
    priority: "Medium",
    status: "planned",
    notes: [],
  },
];

/* ------------------------------------------------------------------ helpers  */

export const OPEN_STATUSES: WeeklyStatus[] = ["planned", "in_progress"];

/** A task is past the week deadline once its planned day is behind today and it
 *  is still open. The real app flips these to not_completed after Thursday. */
export function isOverdue(entry: WeeklyEntry): boolean {
  return (
    entry.weekStart === CURRENT_WEEK &&
    entry.day < TODAY_DAY &&
    OPEN_STATUSES.includes(entry.status)
  );
}

export function completionRate(entries: WeeklyEntry[]): number {
  const counted = entries.filter((e) => e.status !== "carried_over");
  if (counted.length === 0) return 0;
  const done = counted.filter((e) => e.status === "completed").length;
  return Math.round((done / counted.length) * 100);
}

export function rateTone(rate: number): string {
  if (rate >= 80) return "text-healthy";
  if (rate >= 50) return "text-warn";
  return "text-fault";
}

export function rateBar(rate: number): string {
  if (rate >= 80) return "bg-healthy";
  if (rate >= 50) return "bg-warn";
  return "bg-fault";
}

export function rateVerdict(rate: number): string {
  if (rate >= 80) return "עומדים ביעדים";
  if (rate >= 50) return "עומדים ביעדים חלקית";
  return "לא עומדים ביעדים";
}

/* ------------------------------------------------------------------ מדדים */
// נגזר מ-WEEKLY_ENTRIES ולא נכתב ביד, כדי שהמספרים בכרטיסים לא יתנתקו
// מהמשימות שמוצגות מתחתיהם.

export type WeekStats = {
  weekStart: string;
  /** סך הרשומות השבועיות */
  total: number;
  completed: number;
  /** הגיעו משבוע קודם */
  carriedIn: number;
  /** נדחפו לשבוע הבא */
  carriedOut: number;
  completionPct: number;
};

export function statsFor(weekStart: string): WeekStats {
  const entries = WEEKLY_ENTRIES.filter((e) => e.weekStart === weekStart);
  // Same basis as completionRate — carried_over rows are excluded. Counting
  // them here would put a KPI tile at odds with the board beside it.
  const counted = entries.filter((e) => e.status !== "carried_over");
  return {
    weekStart,
    total: counted.length,
    completed: counted.filter((e) => e.status === "completed").length,
    carriedIn: entries.filter((e) => e.carriedFrom).length,
    carriedOut: entries.filter((e) => e.carriedTo).length,
    completionPct: completionRate(entries),
  };
}

/** תפוקה שבועית לכל השבועות המתוכננים. */
export const throughput: WeekStats[] = WEEKS.map((w) => statsFor(w.start));

/** רק שבועות שהתחילו — לשבועות עתידיים אין תפוקה, והם ישורטטו כאפס. */
export const throughputToDate: WeekStats[] = throughput.filter(
  (w) => w.weekStart <= CURRENT_WEEK,
);

const currentStats = statsFor(CURRENT_WEEK);
const previousStats = statsFor(WEEKS[0].start);

/**
 * מגמות לשונית "מגמות". לדמו אין היסטוריה, ולכן השבועות הקודמים הוצהרו;
 * כל ערך שאפשר לגזור מהרשומות (גלגולים בשבוע שעבר ובשבוע הזה) נגזר, כדי
 * שהכרטיס לא יסתור את הלוח. הסדר: מהישן לחדש.
 */
export const insights = {
  /** משימות שנסגרו במועד, מתוך אלה שנסגרו. */
  onTimeSeries: [64.0, 66.8, 65.2, 69.5, 70.1, 70.9, 74.1],
  /** גלגול לשבוע הזה — המדד שזז בכיוון הלא נכון. */
  carriedInSeries: [
    1,
    2,
    1,
    1,
    previousStats.carriedIn,
    currentStats.carriedIn,
  ],
  /** גיל ממוצע של משימה פתוחה, בימים. הוצהר: אין תאריך יצירה ברשומות. */
  openAgeSeries: [4.8, 5.1, 5.6, 5.4, 5.9, 6.1, 6.4],
  /** אחוז השלמה של שבועות שנסגרו; האחרון הוא השבוע שעבר, נגזר. */
  completionSeries: [62, 66, 63, 69, 72, previousStats.completionPct],
} as const;
