/**
 * Production work beyond the three Systems. Every line here is on the résumé
 * (linkedin-profile/build_resume_pdf.py) and can be defended in an interview:
 * no derived estimates, no rounding up.
 *
 * `figures` are the strings that render in mono inside `body` — the site's
 * rule is that data reads as data.
 */
export type Shipped = {
  name: string;
  where: string;
  body: string;
  figures: string[];
};

export const shipped: Shipped[] = [
  {
    name: "Lead processing on self-hosted n8n",
    where: "Richer LTD",
    body: "Re-architected lead processing onto self-hosted n8n and ended a recurring loss of lead data. 20,000+ leads have gone through it in four months.",
    figures: ["20,000+"],
  },
  {
    name: "WhatsApp provider migration",
    where: "Richer LTD",
    body: "Moved every production WhatsApp flow, 8 flows and 12 templates, to a new API provider with zero downtime.",
    figures: ["8", "12"],
  },
  {
    name: "Richer Academy",
    where: "Richer LTD",
    body: "The company's learning platform, used by 4,000+ students. I shipped a student AI agent with mentor handoff, a mentor inbox and automatic publishing of Zoom recordings, and I'm building its iPhone app.",
    figures: ["4,000+"],
  },
  {
    name: "AI course advisor",
    where: "StepUp",
    body: "Took over a broken Base44 platform, repaired it, and built an agent that walks students through syllabus, eligibility and funding, with a path to a human. First two months: 81 prospects engaged, 26 qualified, 6 deals closed entirely through the agent.",
    figures: ["81", "26", "6"],
  },
  {
    name: "Scheduling SaaS, paid tier",
    where: "MOOZ",
    body: "Redesigned a client's live scheduling product, 300+ users on its free plan, and built the paid tier: recurring Cardcom billing with refunds, a Pro trial and Meta Pixel sign-up tracking, covered by 180+ automated tests.",
    figures: ["300+", "180+"],
  },
  {
    name: "LeadGuard",
    where: "Richer LTD",
    body: "An internal tool that catches gaps in the data marketing webhooks send in.",
    figures: [],
  },
];
