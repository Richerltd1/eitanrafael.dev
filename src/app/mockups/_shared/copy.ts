/** The cut-down home copy, shared by all three mockups so only the design
 *  differs between them. Numbers are the résumé's, nothing else. */

export const EMAIL = "ethedoss@gmail.com";
export const RESUME = "/Eitan-Rafael-Resume.pdf";

export const ROLE = "Automation & AI agent engineer";

export const LEAD =
  "I build automations, integrations and AI agents for real businesses, and I keep them running.";

export const PROOF = [
  "~340 automations in production at Richer LTD",
  "40+ projects for 25+ businesses through Ethed, my practice",
] as const;

export const SYSTEMS_NOTE = "Running on this site, on synthetic data";

export const SYSTEMS = [
  {
    name: "Automations Command Center",
    what: "Automation health, and what breaks downstream",
    href: "/work/command-center",
  },
  {
    name: "Richer AI Agents Hub",
    what: "WhatsApp AI agents that qualify leads",
    href: "/work/agents-hub",
  },
  {
    name: "RicherTask",
    what: "Weekly planning board for a college's staff",
    href: "/work/richertask",
  },
] as const;
