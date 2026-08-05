// נתונים סינתטיים. הומצאו עבור הדמו הזה — שום שיחה, מספר או ליד אמיתי
// לא מופיע כאן.

export type AgentStatus = "active" | "paused";

export type Agent = {
  id: string;
  name: string;
  purpose: string;
  waNumber: string;
  status: AgentStatus;
  model: string;
  today: number;
  openThreads: number;
  handoffRate: number;
};

export const agents: Agent[] = [
  {
    id: "setton",
    name: "שיווק שותפים — האחים סיטון",
    purpose: "סינון וכשירות לידים נכנסים לקורס שיווק שותפים",
    waNumber: "+972-55-000-0142",
    status: "active",
    model: "GPT-4o",
    today: 214,
    openThreads: 38,
    handoffRate: 17.6,
  },
  {
    id: "admissions",
    name: "הרשמה — מכללת ריצ'ר",
    purpose: "מענה על תנאי קבלה, מסלולים ומימון",
    waNumber: "+972-55-000-0188",
    status: "active",
    model: "GPT-4o",
    today: 96,
    openThreads: 21,
    handoffRate: 24.1,
  },
  {
    id: "mentors",
    name: "ליווי מנטורים",
    purpose: "התראה למנטור כשסטודנט לא קיבל מענה",
    waNumber: "+972-55-000-0203",
    status: "active",
    model: "GPT-4o mini",
    today: 42,
    openThreads: 6,
    handoffRate: 8.3,
  },
  {
    id: "retention",
    name: "שימור לקוחות",
    purpose: "פנייה יזומה ללקוחות שביקשו לבטל",
    waNumber: "+972-55-000-0217",
    status: "paused",
    model: "Claude Sonnet",
    today: 0,
    openThreads: 0,
    handoffRate: 41.0,
  },
];

export const funnel = [
  { stage: "לידים שנכנסו", value: 7414 },
  { stage: "נכנסו לשיחה", value: 1664 },
  { stage: "נקבעה פגישה", value: 293 },
  { stage: "נסגרה עסקה", value: 86 },
];

// כל סוכן מטפל בתהליך אחר, ולכן לכל אחד אוצר מילים משלו לסטטוסים:
// סוכני לידים מסננים וקובעים פגישות, סוכן המנטורים מעביר ומחכה,
// וסוכן השימור שומר או מאבד לקוח.
export type ThreadStatus =
  | "handed-off"
  | "meeting-booked"
  | "qualifying"
  | "disqualified"
  | "escalated"
  | "awaiting"
  | "retained"
  | "churned";

export const THREAD_STATUS_LABEL: Record<ThreadStatus, string> = {
  "handed-off": "הועבר לנציג",
  "meeting-booked": "נקבעה פגישה",
  qualifying: "בתהליך סינון",
  disqualified: "לא רלוונטי",
  escalated: "הועבר למנטור",
  awaiting: "ממתין למנטור",
  retained: "הלקוח נשמר",
  churned: "ביטל בכל זאת",
};

export type Message = {
  from: "agent" | "lead" | "system";
  text: string;
  at: string;
};

export type Thread = {
  id: string;
  agentId: string;
  leadName: string;
  waNumber: string;
  status: ThreadStatus;
  lastAt: string;
  messages: Message[];
};

export const threads: Thread[] = [
  {
    id: "t-1",
    agentId: "setton",
    leadName: "דניאל א׳",
    waNumber: "+972-52-000-0117",
    status: "handed-off",
    lastAt: "אתמול 19:04",
    messages: [
      {
        from: "agent",
        at: "18:31",
        text: "היי דניאל, מיכל מהאחים סיטון 👋 קיבלנו את הפרטים שהשארת על הקורס לשיווק שותפים. אפשר שתי שאלות קצרות כדי לראות אם זה בכלל מתאים לך?",
      },
      { from: "lead", at: "18:44", text: "כן בטח" },
      {
        from: "agent",
        at: "18:44",
        text: "מעולה. יש לך כרגע ניסיון בשיווק דיגיטלי, או שאתה מתחיל מאפס?",
      },
      { from: "lead", at: "18:47", text: "מאפס לגמרי" },
      {
        from: "agent",
        at: "18:47",
        text: "זה בסדר גמור, רוב המשתתפים מתחילים בדיוק משם. וכמה שעות בשבוע אתה יכול להקדיש לזה בפועל?",
      },
      { from: "lead", at: "18:52", text: "רק אחרי העבודה. נגיד 10 שעות" },
      {
        from: "agent",
        at: "18:52",
        text: "מסתדר עם המסלול. שאלה אחרונה — הקורס הוא בהשקעה של 14,900 ₪, עם אפשרות לפריסה. זה בטווח שחשבת עליו?",
      },
      { from: "lead", at: "18:58", text: "האמת שזה יותר ממה שחשבתי" },
      {
        from: "agent",
        at: "18:59",
        text: "מבין. אני לא הולכת ללחוץ אותך על זה — רוב האנשים פורסים ל-12 תשלומים של 1,241 ₪, וזה מה שהופך את זה לאפשרי. שווה לך לשמוע את המספרים מיוסי, שיראה לך בדיוק מה כלול ומה יצא למחזור הקודם?",
      },
      { from: "lead", at: "19:02", text: "כן, אפשר" },
      {
        from: "agent",
        at: "19:03",
        text: "קבעתי לך זום עם יוסי למחר ב-19:00, ההזמנה נשלחה למייל. יוסי רואה את מה שדיברנו כאן, אז לא תצטרך לחזור על עצמך 🙌",
      },
      {
        from: "system",
        at: "19:04",
        text: "הועבר לנציג — יוסי כ׳ · היסטוריית השיחה צורפה לכרטיס הליד",
      },
    ],
  },
  {
    id: "t-2",
    agentId: "setton",
    leadName: "שירן מ׳",
    waNumber: "+972-52-000-0233",
    status: "meeting-booked",
    lastAt: "היום 11:22",
    messages: [
      {
        from: "agent",
        at: "10:58",
        text: "היי שירן, מיכל מהאחים סיטון 👋 ראיתי שהשארת פרטים על הקורס. מה גרם לך להתעניין דווקא עכשיו?",
      },
      {
        from: "lead",
        at: "11:10",
        text: "אני בחל״ת ומחפשת משהו שאפשר לעשות מהבית",
      },
      {
        from: "agent",
        at: "11:11",
        text: "הגיוני. חשוב שאגיד לך מראש — זה לא הכנסה מיידית, לוקח בערך 3-4 חודשים עד העמלות הראשונות. זה מסתדר עם מה שאת צריכה?",
      },
      { from: "lead", at: "11:18", text: "כן, אני לא מחפשת משהו להיום" },
      {
        from: "agent",
        at: "11:19",
        text: "אז זה יכול להתאים. קבעתי לך שיחה עם יוסי למחר ב-17:30 — הוא יעבור איתך על המסלול ועל המימון.",
      },
      { from: "lead", at: "11:22", text: "מעולה, תודה" },
    ],
  },
  {
    id: "t-3",
    agentId: "setton",
    leadName: "אבי ל׳",
    waNumber: "+972-52-000-0341",
    status: "qualifying",
    lastAt: "היום 12:40",
    messages: [
      {
        from: "agent",
        at: "12:31",
        text: "היי אבי, מיכל מהאחים סיטון 👋 קיבלנו את הפרטים שהשארת. אפשר שתי שאלות קצרות?",
      },
      { from: "lead", at: "12:39", text: "מה המחיר?" },
      {
        from: "agent",
        at: "12:40",
        text: "14,900 ₪ עם אפשרות לפריסה ל-12 תשלומים. לפני שנדבר על זה — מה אתה עושה היום, כדי שאדע אם המסלול בכלל רלוונטי לך?",
      },
    ],
  },
  {
    id: "t-4",
    agentId: "setton",
    leadName: "רון ב׳",
    waNumber: "+972-52-000-0388",
    status: "disqualified",
    lastAt: "אתמול 15:07",
    messages: [
      {
        from: "agent",
        at: "14:52",
        text: "היי רון, מיכל מהאחים סיטון 👋 השארת פרטים על הקורס לשיווק שותפים. זה עדיין רלוונטי?",
      },
      { from: "lead", at: "15:05", text: "לא, מילאתי בטעות. תודה" },
      {
        from: "agent",
        at: "15:06",
        text: "אין בעיה בכלל, מסירה אותך מהרשימה. יום טוב 🙏",
      },
      {
        from: "system",
        at: "15:07",
        text: "סומן כלא רלוונטי · לא הועבר לנציג",
      },
    ],
  },
  {
    id: "t-5",
    agentId: "admissions",
    leadName: "נועה ק׳",
    waNumber: "+972-52-000-0402",
    status: "handed-off",
    lastAt: "היום 09:15",
    messages: [
      {
        from: "agent",
        at: "09:02",
        text: "בוקר טוב נועה, אני העוזרת הדיגיטלית של מכללת ריצ'ר 👋 על איזה מסלול חשבת?",
      },
      { from: "lead", at: "09:09", text: "QA. יש מימון דרך משרד הביטחון?" },
      {
        from: "agent",
        at: "09:10",
        text: "יש מסלול מימון למשוחררים, אבל הזכאות נקבעת דרך העובד/ת הסוציאלי/ת שלך ולא דרכנו. זה תחום שאני לא רוצה לתת בו תשובה לא מדויקת — מעבירה אותך לרכזת שמטפלת בזה מול משרד הביטחון.",
      },
      {
        from: "system",
        at: "09:15",
        text: "הועבר לנציג — רכזת מימון · סיבה: שאלת זכאות מחוץ לתחום הסוכן",
      },
    ],
  },
  {
    id: "t-6",
    agentId: "mentors",
    leadName: "יובל אדרי (מנטור)",
    waNumber: "+972-52-000-0455",
    status: "escalated",
    lastAt: "היום 14:05",
    messages: [
      {
        from: "agent",
        at: "14:02",
        text: "היי יובל 👋 נועה ק׳ ממחזור 14 שאלה בקבוצה לפני 3 ימים ולא קיבלה מענה. השאלה: איך מגישים את פרויקט הגמר כשעובדים בזוגות?",
      },
      { from: "lead", at: "14:04", text: "פספסתי את זה לגמרי. עונה לה עכשיו" },
      {
        from: "agent",
        at: "14:04",
        text: "מעולה. אם היא לא תקבל מענה עד מחר ב-14:00 אני אזכיר שוב.",
      },
      {
        from: "system",
        at: "14:05",
        text: "הועבר למנטור — יובל אדרי · תזכורת נקבעה ל-24 שעות",
      },
    ],
  },
  {
    id: "t-7",
    agentId: "mentors",
    leadName: "אורי פלד (מנטור)",
    waNumber: "+972-52-000-0478",
    status: "awaiting",
    lastAt: "היום 13:00",
    messages: [
      {
        from: "agent",
        at: "09:12",
        text: "בוקר טוב אורי 👋 שתי שאלות פתוחות במחזור Data Analyst 14 ממתינות 4 ימים. תוכל לעבור עליהן היום?",
      },
      {
        from: "system",
        at: "13:00",
        text: "לא התקבל מענה · תזכורת שנייה נשלחה אוטומטית",
      },
      {
        from: "agent",
        at: "13:00",
        text: "אורי, מזכירה — 2 שאלות עדיין ממתינות. אם זה לא מסתדר לך היום, אעביר את זה לרכזת האקדמית כדי שהסטודנטים לא ימשיכו לחכות.",
      },
    ],
  },
  {
    id: "t-8",
    agentId: "mentors",
    leadName: "תמר זילבר (מנטורית)",
    waNumber: "+972-52-000-0491",
    status: "escalated",
    lastAt: "אתמול 20:14",
    messages: [
      {
        from: "agent",
        at: "20:02",
        text: "היי תמר 👋 זיהיתי שאלה של דניאל חורי שממתינה 26 שעות בקבוצת מרכז תוכן.",
      },
      {
        from: "lead",
        at: "20:13",
        text: "עניתי לו בפרטי אתמול בערב, הכל סגור",
      },
      {
        from: "agent",
        at: "20:13",
        text: "תודה, מעדכנת. סוגרת את ההתראה כדי שלא תקבלי עליה תזכורות.",
      },
      {
        from: "system",
        at: "20:14",
        text: "נסגר · המנטורית השיבה בערוץ פרטי, מחוץ לקבוצה",
      },
    ],
  },
  {
    id: "t-9",
    agentId: "retention",
    leadName: "שירה מ׳",
    waNumber: "+972-52-000-0512",
    status: "retained",
    lastAt: "31/07 11:36",
    messages: [
      {
        from: "agent",
        at: "11:02",
        text: "היי שירה, מדברת דנה מריצ'ר 👋 קיבלנו את הבקשה שלך לבטל את ההרשמה למחזור הקרוב. לפני שאני מטפלת בזה — קרה משהו ספציפי, או שזה עניין של תזמון?",
      },
      {
        from: "lead",
        at: "11:20",
        text: "תזמון. התחלתי עבודה חדשה ואין לי ראש ללמוד עכשיו",
      },
      {
        from: "agent",
        at: "11:21",
        text: "מובן לגמרי. יש אפשרות להקפיא את המקום למחזור הבא בלי עלות נוספת — ככה את לא מאבדת את מה ששילמת ולא מתחייבת ללמוד עכשיו. רלוונטי?",
      },
      {
        from: "lead",
        at: "11:34",
        text: "רגע, זה אפשרי? הייתי בטוחה שאני מאבדת את הכסף",
      },
      {
        from: "agent",
        at: "11:35",
        text: "אפשרי. מעבירה לרכזת שתסגור איתך את התאריך המדויק — היא רואה את השיחה הזאת, אז לא תצטרכי להסביר מהתחלה.",
      },
      {
        from: "system",
        at: "11:36",
        text: "הלקוחה נשמרה · הוקפא למחזור הבא · הועבר לרכזת",
      },
    ],
  },
  {
    id: "t-10",
    agentId: "retention",
    leadName: "איתי ב׳",
    waNumber: "+972-52-000-0538",
    status: "churned",
    lastAt: "29/07 16:54",
    messages: [
      {
        from: "agent",
        at: "16:40",
        text: "היי איתי, מדברת דנה מריצ'ר 👋 קיבלנו בקשה לבטל את ההרשמה. אפשר לשאול מה הסיבה?",
      },
      {
        from: "lead",
        at: "16:52",
        text: "מצאתי מסלול אחר שמתאים לי יותר, כבר שילמתי שם",
      },
      {
        from: "agent",
        at: "16:53",
        text: "מובן. אני לא הולכת לנסות לשכנע — זו החלטה שלך. מעבירה לביטול, ותקבל אישור במייל בתוך 3 ימי עסקים. בהצלחה בלימודים 🙏",
      },
      {
        from: "system",
        at: "16:54",
        text: "בוטל לבקשת הלקוח · לא בוצע ניסיון שימור נוסף",
      },
    ],
  },
];

// --- מגמה שבועית ------------------------------------------------------------
// הלידים עלו כשהגדילו את תקציב הפרסום, ואחוז הכניסה לשיחה ירד — איכות
// הליד נשחקה. הסכומים מתיישבים בדיוק עם `funnel`: 7,414 לידים, 1,664 בשיחה.
export const weekly = [
  { week: 1, leads: 480, engaged: 132 },
  { week: 2, leads: 520, engaged: 138 },
  { week: 3, leads: 588, engaged: 151 },
  { week: 4, leads: 640, engaged: 160 },
  { week: 5, leads: 672, engaged: 163 },
  { week: 6, leads: 700, engaged: 165 },
  { week: 7, leads: 728, engaged: 164 },
  { week: 8, leads: 756, engaged: 163 },
  { week: 9, leads: 784, engaged: 160 },
  { week: 10, leads: 812, engaged: 157 },
  { week: 11, leads: 734, engaged: 111 },
];

function engagementPct(weeks: typeof weekly) {
  const leads = weeks.reduce((sum, w) => sum + w.leads, 0);
  const engaged = weeks.reduce((sum, w) => sum + w.engaged, 0);
  return (engaged / leads) * 100;
}

export const engagementFirst3 = engagementPct(weekly.slice(0, 3));
export const engagementLast3 = engagementPct(weekly.slice(-3));
/** שלילי במכוון: הרחבת התקציב הביאה לידים פחות איכותיים. */
export const engagementDeltaPp = engagementLast3 - engagementFirst3;

export const operations = {
  /** הנקודה כולה: נציג ענה בתוך שעות, הסוכן עונה בתוך שניות. */
  medianFirstResponseSeconds: 38,
  medianFirstResponseBeforeMinutes: 247,
  /** 1,664 שיחות × כ-9 דקות עבודת נציג לכל שיחה. */
  repHoursSaved: 251,
  /** עלות הפעלת המערכת לכל התקופה, בשקלים. */
  spendIls: 4920,
  /** שיעור השיחות שהסוכן סגר בלי מעורבות אדם. */
  containmentPct: 82.4,
} as const;

export const costPerBookedMeeting = operations.spendIls / funnel[2].value;
export const costPerClosedDeal = operations.spendIls / funnel[3].value;

export const dailyVolume = [
  { hour: "08", messages: 12 },
  { hour: "09", messages: 34 },
  { hour: "10", messages: 58 },
  { hour: "11", messages: 71 },
  { hour: "12", messages: 44 },
  { hour: "13", messages: 29 },
  { hour: "14", messages: 51 },
  { hour: "15", messages: 66 },
  { hour: "16", messages: 82 },
  { hour: "17", messages: 94 },
  { hour: "18", messages: 88 },
  { hour: "19", messages: 61 },
];
