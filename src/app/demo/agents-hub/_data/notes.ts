// English annotations for the Hebrew transcripts. They name what the agent is
// doing at each turn; they are not translations. The conversations stay in
// the Hebrew they were written in, and stay synthetic like everything else
// in this demo.
//
// Keyed by thread id, then by message index in that thread.

export const NOTES: Record<string, Record<number, string>> = {
  "t-1": {
    0: "Opens with the lead's name and source, asks permission to qualify",
    2: "Qualifies: prior experience",
    3: "Lead: starting from zero",
    4: "Normalises it, then qualifies: hours per week",
    6: "Qualifies: budget. Price and payment plan stated up front",
    7: "Lead: more than expected (price objection)",
    8: "Handles the objection without pushing; offers a human with the numbers",
    10: "Books the meeting, tells the lead the rep already has the context",
    11: "Hands off to a human rep with the full history on the CRM record",
  },
  "t-2": {
    0: "Asks what triggered the interest now",
    1: "Lead: on unpaid leave, wants something from home",
    2: "Sets honest expectations: no instant income, 3–4 months to first commission",
    4: "Qualified. Books the call with the rep",
  },
  "t-3": {
    1: "Lead skips ahead: asks the price",
    2: "Answers straight, then steers back to qualification",
  },
  "t-4": {
    1: "Lead: filled in the form by mistake (stop signal)",
    2: "Stops at once and removes them. No second attempt",
    3: "Marked not relevant. Never reaches a rep",
  },
  "t-5": {
    1: "Lead asks about Ministry of Defence funding",
    2: "Out of scope: eligibility is decided elsewhere, so it does not guess",
    3: "Hands off to the funding coordinator, reason recorded",
  },
  "t-6": {
    0: "Alerts a mentor: a student's question unanswered for 3 days",
    1: "Mentor: missed it, answering now",
    2: "Schedules a follow-up in case the student still has no answer",
    3: "Escalated to the mentor, 24-hour reminder set",
  },
  "t-7": {
    0: "Nudges a mentor about questions waiting 4 days",
    1: "No reply, so a second reminder goes out automatically",
    2: "Offers to route it to the academic coordinator instead",
  },
  "t-8": {
    0: "Flags a question that has waited 26 hours",
    1: "Mentor: already answered privately",
    2: "Closes the alert so the mentor stops getting reminders",
  },
  "t-9": {
    0: "Retention: asks why before processing the cancellation",
    1: "Customer: timing, just started a new job",
    2: "Offers a free deferral to the next cohort",
    3: "Customer: thought the money was lost",
    4: "Confirms and hands off to the coordinator, history attached",
    5: "Customer kept: deferred to the next cohort",
  },
  "t-10": {
    1: "Customer: already paid elsewhere (stop signal)",
    2: "Does not argue. Processes the cancellation",
    3: "Cancelled at the customer's request, no further retention attempt",
  },
};
