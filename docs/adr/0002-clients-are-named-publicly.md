# Clients are named publicly

The Case studies name Richer LTD, Setton Brothers and StepUp directly, rather than describing them generically ("a vocational college", "a US real-estate investment firm"). Eitan chose this deliberately after the trade-off was put to him: named clients are stronger, verifiable social proof, and the client names carry weight in the Israeli market he is hiring into.

## Consequences

This was argued against at the time and the reasoning is worth preserving, because a future reader may otherwise assume it was an oversight and "fix" it. A public, indexed site naming an active exclusive client also exposes, by implication, that client's system topology — which platforms they run, how their CRM connects to their messaging stack, roughly what they spend. Richer LTD is Eitan's current exclusive engagement, so the exposure is of a live relationship rather than a finished one, and StepUp's end users are injured military veterans, a sensitive population.

Two constraints follow and must hold regardless of this decision:

- Demos contain Synthetic Data only. Naming a client does not license publishing their data.
- Case studies describe architecture and decisions, never credentials, endpoints, internal URLs or account identifiers.

If a client objects later, anonymising is a text-only change to `src/lib/projects.ts` — but search engines and archives will already have the named version, so the decision is effectively one-way.
