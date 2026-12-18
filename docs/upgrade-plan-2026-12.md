# Portfolio upgrade — December 2026

Goal: take eitanrafael.vercel.app to a very high quality bar for Forward Deployed /
Solutions / Automation / GTM engineering hiring managers, without replacing the
identity. Refinement, not redesign.

## Decisions (Eitan, 2026-12-07)

- Skills: impeccable (lead), ui-ux-pro-max, frontend-design, copywriting + avoid-ai-writing.
- Scope: all four — first screen, content refresh from the new résumé, demo upgrades, full polish.
- Visual direction: keep and refine. Dark ink, lime brand, mono for data, Archivo/Plex/Heebo,
  pixel-art portrait stays.
- GitHub link: removed from the site, matching the résumé.

## Truth source

Every claim comes from `~/projects/linkedin-profile/build_resume_pdf.py` (live résumé,
2026-12-06). No new numbers. Demo metrics stay synthetic and labelled.

## Constraints carried from DESIGN-BRIEF.md

RTL correctness in Hebrew demos; synthetic-data badge on every demo; click-to-load
demos; no iframe below `lg`; no horizontal scroll on mobile; single column; dark only;
no new fonts; health colours keep meaning; every existing interaction keeps working.

## Phases

- [x] 1. Content: résumé-accurate copy, freelance "selected work" (StepUp, MOOZ, Setton),
      Richer work beyond the three systems (n8n re-architecture, WhatsApp migration,
      Richer Academy, MCP), skills from the résumé, GitHub removed.
- [x] 2. First screen: compact hero so the first System is visible on a 1440×800
      laptop; drop "( ETHED )", the discipline list and section numbers.
- [x] 3. Demos: English annotation layer on the Agents Hub transcript (no translation);
      richer KPI surfaces with honest deltas (at least one flat or worsening).
- [x] 4. Polish: remove eyebrow kickers above headings, unicode-glyph icons on marketing
      pages, film grain; theme scrollbars; spacing rhythm; contact ending; case-study
      hierarchy; mobile pass.
- [x] 5. Verify: `npm run build`, `npm run test:e2e` (update tests only where copy
      changed on purpose), visual review desktop + mobile, impeccable detect.
- [x] 6. Ship: superseded by the poster redesign (ADR 0004), approved and live 2026-12-18.
