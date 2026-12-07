import type { GuideStep } from "@/lib/demo-guide";

export type Project = {
  slug: string;
  name: string;
  /** Short identifier shown in mono type — this is the real demo route. */
  handle: string;
  client: string;
  role: string;
  period: string;
  /** One plain sentence: what the system does for the business. */
  summary: string;
  /** One line for the home page's first screen: what it is, in plain words. */
  tagline: string;
  stack: string[];
  /** Facts that can be pointed at in an interview, not derived estimates. */
  scale: { label: string; value: string }[];
  problem: string;
  build: string[];
  hardPart: { title: string; body: string };
  outcome: string;
  demoNote: string;
  /** What the demo exists to prove, as steps its frame can perform. */
  demoGuide?: GuideStep[];
};

export const projects: Project[] = [
  {
    slug: "command-center",
    name: "Automations Command Center",
    tagline: "Automation health, and what breaks downstream",
    handle: "command-center",
    client: "Richer LTD",
    role: "Sole engineer",
    period: "2026",
    summary:
      "A live map of every automation the business runs, so when one breaks you can see what else is about to break with it.",
    stack: ["Next.js", "TypeScript", "Supabase", "Vercel", "Make.com API", "Fireberry API"],
    scale: [
      { label: "Automations tracked", value: "~341" },
      { label: "Cross-system dependencies", value: "~793" },
      { label: "Platforms unified", value: "3" },
      { label: "MCP tools for agents", value: "17" },
    ],
    problem:
      "The company ran hundreds of automations across Make.com, n8n and Fireberry CRM, and nobody could answer the two questions that mattered during an incident: what is broken, and what depends on it. Failures were found when a salesperson noticed a lead had gone missing. By then the damage was already done and the cause was three systems upstream.",
    build: [
      "Pulled the full automation inventory from the Make.com and Fireberry REST APIs and normalised three different platform shapes into one model.",
      "Derived the dependency graph by parsing each automation's modules for the webhooks, records and fields it reads and writes, then linking producers to consumers.",
      "Added health monitoring and error tracking on top of the graph, so a failure highlights the downstream chain instead of a single node.",
      "Shipped it as the team's daily operations tool rather than a report: it answers questions during an incident, not after one.",
      "Exposed the same model to AI agents through a 17-tool MCP server, so an agent can look up an automation, see what depends on it and open a ticket.",
    ],
    hardPart: {
      title: "Dependencies aren't declared anywhere",
      body: "No platform tells you that a Make scenario feeds a Fireberry field that a second scenario later reads. That relationship only exists implicitly, in module configuration. Building the map meant inferring edges from configuration rather than reading them from an API, and accepting that inference is fallible. So the map shows how each edge was derived, and a wrong edge can be corrected rather than silently trusted.",
    },
    outcome:
      "The graph surfaced chains nobody had documented, including cross-platform ones, and made a 2.6x platform overspend traceable to the specific flows responsible.",
    demoNote:
      "The demo runs on synthetic automations and a synthetic dependency graph. The structure, health model and interactions match the real tool.",
  },
  {
    slug: "agents-hub",
    name: "Richer AI Agents Hub",
    tagline: "WhatsApp AI agents that qualify leads",
    handle: "agents-hub",
    client: "Richer College, first agent for Setton Brothers",
    role: "Sole engineer",
    period: "2025–2026",
    summary:
      "One system running several AI agents, each on its own WhatsApp number, qualifying inbound leads in Hebrew before a salesperson ever opens the conversation.",
    stack: ["React", "Supabase", "WhatsApp Business API", "OpenAI", "Langfuse", "Vercel"],
    scale: [
      { label: "Leads processed", value: "7,414" },
      { label: "Engaged in conversation", value: "1,664" },
      { label: "Meetings booked", value: "293" },
      { label: "Deals closed", value: "86" },
    ],
    problem:
      "The business bought cheap, low-intent leads in volume. Reps burned their day on people who would never buy, and the genuinely interested ones waited hours for a first reply, and by then they had cooled. The instinct was to hire more reps. The actual problem was that no qualification happened before human time was spent.",
    build: [
      "Built a multi-agent architecture: one shared platform, several independent agents, each with its own WhatsApp number, prompt and configuration.",
      "Each agent opens the conversation in Hebrew within seconds, asks the qualifying questions a rep would ask, handles the common hesitations, and books a meeting when the lead is ready.",
      "Anything outside the agent's scope hands off to a human with the conversation history attached, so the rep starts informed instead of starting over.",
      "Instrumented every conversation with Langfuse, so prompt changes could be judged on booking rate rather than on how the output read.",
    ],
    hardPart: {
      title: "Knowing when to stop talking",
      body: "The failure mode of a qualification agent isn't a wrong answer, it's refusing to let go: pushing for a booking when the person has said something that a human would recognise as a stop signal. Getting the handoff boundary right mattered more than any prompt tuning, because a bad handoff costs a lead permanently while a clumsy sentence costs nothing.",
    },
    outcome:
      "Of 7,414 leads processed in the first eleven weeks, 1,664 held a real conversation, 293 booked a meeting and 86 closed. Reps stopped spending their day on unqualified leads.",
    demoNote:
      "The demo uses invented agents, fake numbers and a written transcript. No real customer conversation appears anywhere in it.",
  },
  {
    slug: "richertask",
    name: "RicherTask",
    tagline: "Weekly planning board for a college's staff",
    handle: "richertask",
    client: "Richer LTD",
    role: "Sole engineer",
    period: "2025–2026",
    summary:
      "Task and weekly planning for the college's staff, in Hebrew, built around how the team already worked instead of a methodology they would have to adopt.",
    stack: ["Next.js", "TypeScript", "Supabase", "Row Level Security", "Vercel"],
    scale: [
      { label: "Commits", value: "1,300+" },
      { label: "Used in production", value: "Daily" },
      { label: "Access model", value: "Per-user RLS" },
    ],
    problem:
      "Work lived in WhatsApp messages and people's heads. Anything not urgent was invisible until it became urgent. Off-the-shelf tools had been tried and abandoned twice, because they asked the team to adopt a workflow rather than reflecting the one they had.",
    build: [
      "Modelled the team's real units of work (personal tasks, weekly planning, workspaces and projects) rather than imposing a sprint or kanban structure.",
      "Made the weekly view the default screen, because the team plans in weeks and an unfinished task rolling forward is the normal case, not an exception.",
      "Enforced access per user in the database with Row Level Security, so a query cannot return another person's tasks regardless of what the client asks for.",
      "Built it in Hebrew and right-to-left from the first commit, not as a translation layer added afterwards.",
      "Added an MCP server, so AI agents can work in the same task system as the team.",
      "Connected WhatsApp through HookMyApp: assigning or completing a task sends an approved template message, each project sets who receives which events, and a failed send gets up to five attempts.",
    ],
    hardPart: {
      title: "Adoption, not features",
      body: "Two tools had already failed here, so the risk was never technical. It was that staff would open it once and go back to WhatsApp. That constraint drove the design: the weekly view is the landing screen, rolling a task forward takes one action, and nothing requires a status update that exists only to feed a report.",
    },
    outcome:
      "It became the tool the team actually opens, across 1,300+ commits of iteration driven by watching people use it rather than by a roadmap.",
    demoNote:
      "The demo uses invented tasks, projects and people. Hebrew and right-to-left layout match the real application.",
    demoGuide: [
      {
        id: "whatsapp-send",
        title: "A finished task reaches WhatsApp",
        detail:
          "Tick any task. Its project's recipients get the real template message, sent through HookMyApp.",
      },
      {
        id: "whatsapp-settings",
        title: "Each project picks its recipients",
        detail:
          "Choose who gets messages, and for which events, project by project.",
      },
    ],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
