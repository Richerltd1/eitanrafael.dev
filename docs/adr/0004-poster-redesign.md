# Redesign as a bold poster: cobalt and cream, an anchored Character, kinetic type

The December 2026 upgrade polished the dark, lime-accented "status board" look.
Eitan still did not like the site, and singled out the Character's movement:
the pixel portrait sat in a game-card frame ("EITAN.PNG", "CLASS · AUTOMATION
ENGINEER"), glided down the page with a tilt and shrank into a mini box over
the work section. It read as a gimmick laid over a dashboard, not as part of
the page.

Decided on 2026-12-07, after a grilling session:

1. **New look from scratch.** The old visual world is evidence, not authority.
   Content, numbers and Demos carry over.
2. **Recruiters first.** The page's job is an email or a résumé download.
   Ethed is shown as proof of work.
3. **Keep the Character and its seven faces; drop the game-card frame.**
4. **Anchored and alive.** The Character stays in the first screen. He
   blinks, breathes, follows the cursor with his eyes and reacts on hover.
   Grab-and-fling stays as a hidden extra. No gliding down the page, no
   collapsing into a mini box.
5. **Mood: bold poster.**
6. **Scope: the home page and the three Case studies.** The Demos keep their
   own product-screen look and Health colours.
7. **Colour: cobalt blue, cream paper, black type.** The site becomes light.
8. **Page motion: kinetic type.** Big headlines slide and reveal on scroll.
9. **Process: three first-screen mockups** with different fonts and
   compositions, all cobalt and cream poster with the Character. Eitan picks
   one, then the full site is built.
10. **The live site keeps today's version.** The redesign is built on the
    `redesign-poster` branch and ships only on approval.
11. **Cut the home text hard.** Detail moves to the Case studies.

## Consequences

- The old hard constraints "dark only", "no light mode" and "no fonts beyond
  Archivo, IBM Plex Mono and Heebo" no longer apply to the home page and Case
  studies. Heebo stays for the Hebrew Demos.
- Blink and eye-follow need art that does not exist; only the seven finished
  faces do. They are drawn over the existing pixels in code (closed lids and
  moving pupils in the face's own colours). If that looks off, it is shown to
  Eitan before it ships.
- Kinetic type follows ADR 0003: the server ships every headline visible, and
  motion only plays after hydration. Reduced-motion visitors get a still page.
- Tests that reference the old frame (`#hero-card`) and the glide or collapse
  behaviour are rewritten with the new home page.

## Considered and rejected

- **Polishing the old look again.** The previous pass did that; the result
  still was not liked.
- **Dropping the Character.** He is the most personal thing on the site.
  The problem was the frame and the movement, not him.
- **Restyling the Demos too.** They are product screens and their Health
  colours carry meaning. Recolouring them breaks that.
