---
name: Eitan Rafael, engineering portfolio
description: A recruiter's poster. Cobalt sheets, cream paper, black type, and one pixel Character.
colors:
  cobalt: "#1f40d0"
  paper: "#f1eadb"
  ink: "#15130f"
  ink-soft: "#4a463d"
  mist: "#c9d1f5"
typography:
  display:
    fontFamily: "League Gothic, sans-serif"
    fontSize: "clamp(4rem, 22vw, 9rem)"
    fontWeight: 400
    lineHeight: 0.82
    letterSpacing: "0.005em"
  headline:
    fontFamily: "League Gothic, sans-serif"
    fontSize: "clamp(3.5rem, 11vw, 10rem)"
    fontWeight: 400
    lineHeight: 0.84
  title:
    fontFamily: "League Gothic, sans-serif"
    fontSize: "clamp(2.75rem, 5.6vw, 5.25rem)"
    fontWeight: 400
    lineHeight: 0.88
  role:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.375
  data:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "22px"
    fontWeight: 400
    lineHeight: 1.25
    fontFeature: "tnum"
  nav:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "12px"
    fontWeight: 400
    letterSpacing: "0.08em"
  label:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.375
    letterSpacing: "0.08em"
rounded:
  none: "0px"
spacing:
  gutter: "24px"
  gutter-wide: "40px"
  rule: "2px"
  row: "32px"
  row-wide: "44px"
components:
  button-primary:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "12px 20px"
  button-primary-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "10px 20px"
  button-outline-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  system-row:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "44px 40px"
  system-row-hover:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.paper}"
  demo-slab:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.paper}"
    padding: "24px 36px 24px 24px"
  demo-slab-hover:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
---

# Design System: Eitan Rafael, engineering portfolio

Scope: the home page and the three case studies, the "poster world" in `src/app/(poster)/`. The three demos under `/demo` keep their own dark dashboard look and are not governed by this file.

## Overview

**Creative North Star: "The Recruiter's Poster"**

One bold printed sheet: who he is, what he does, one line of proof, two actions. The page is built from flat fields of colour the way a screen-printed poster is built from inks. Cobalt is laid down as whole regions (the name sheet, the hard-part band, the contact sheet, hover fills); cream paper carries the reading; black does the type and the rules. Nothing floats above anything else.

Type does the shouting. The name, section heads and system names are set in a condensed gothic at poster scale, and they move: lines rise from behind their own baseline on load and on scroll, and the closing "Email me" slides in as the contact sheet arrives. Small facts speak in a mono voice, so every number reads as data rather than as prose.

The pixel Character is the only illustration. He stands on the sheet unframed, alive but anchored: he breathes, blinks, follows the cursor with his eyes, grins on hover, and can be grabbed and flung by a mouse. He never leaves the first screen.

**Key Characteristics:**
- Cobalt as a field colour, never a thin accent.
- Condensed gothic display at poster scale; Geist for reading; Geist Mono for numbers and labels.
- Hard edges everywhere: 0px radius, 2px black rules, no shadows, no gradients, no glass.
- Kinetic type that is progressive enhancement: all content ships visible, and reduced motion means no movement at all.
- One illustration, the Character, with no frame or label.

## Colors

Three inks and two helpers: cobalt, cream and black, with a faded black and a cobalt-tinted mist for secondary text.

### Primary
- **Print Cobalt** (`cobalt`): the field colour. The name sheet, the case-study title sheet, the "hard part" band, the contact sheet, the demo facade slab, and the hover fill of every system row and strip cell. Also selection and focus outlines on cream.

### Neutral
- **Poster Cream** (`paper`): the paper. Body background, the stub under the name, every reading section. Also the type colour on cobalt.
- **Press Black** (`ink`): type on cream, the 2px rules between rows and cells, the outline button, and the hover state of filled buttons.
- **Faded Ink** (`ink-soft`): secondary text on cream (labels, stack lines, notes). 7.9:1 on paper.
- **Cobalt Mist** (`mist`): secondary text on cobalt, and the label colour a row's secondary text turns to when the row fills cobalt. 5.2:1 on cobalt.

### Named Rules
**The Field Rule.** Cobalt is laid down as a region or a full hover fill, never as a hairline, an underline or a small badge. If the cobalt on a screen is thinner than a button, it is the wrong use.

**The No Black-On-Blue Rule.** Never set ink on cobalt (2.4:1). On cobalt, text is paper (6.5:1) or mist (5.2:1). When a row turns cobalt on hover, its secondary text switches from ink-soft to mist with it.

## Typography

**Display Font:** League Gothic (with sans-serif)
**Body Font:** Geist (with ui-sans-serif, system-ui)
**Label/Mono Font:** Geist Mono (with ui-monospace)

**Character:** A tall, condensed poster gothic that fills a sheet edge to edge, against a quiet modern grotesk and its mono sibling. The gothic is always uppercase and always big; Geist never tries to compete with it.

### Hierarchy
- **Display** (League Gothic 400, `clamp(4rem, 22vw, 9rem)` on phones, `min(17vw, 30svh)` from md, line-height 0.82, uppercase): the name, once per page. Case-study titles use the same treatment.
- **Headline** (League Gothic 400, up to `clamp(3.5rem, 11vw, 10rem)`, line-height 0.84, uppercase): section heads ("Systems I built"). Smaller chapters on case studies step down to `clamp(2.75rem, 5vw, 4.5rem)`.
- **Title** (League Gothic 400, `clamp(2.75rem, 5.6vw, 5.25rem)`, line-height 0.88, uppercase): system names in the systems list and "Other systems".
- **Role** (Geist 700, 1.5rem, tracking -0.015em): the one role line under the name.
- **Body** (Geist 400, 17px, line-height 1.375; 1.625 for long passages): all reading text, held to 46 to 58ch.
- **Data** (Geist Mono 400, 22px, tabular numbers): stat values. Inline numbers in prose are also set in Geist Mono at 0.92em.
- **Nav** (Geist Mono 400, 12px, 0.08em, uppercase): header links and back links.
- **Label** (Geist Mono 400, 11px, 0.08em, uppercase): the names under stats and the keys of fact lists.

### Named Rules
**The Mono Numbers Rule.** Every number a reader might check (stats, counts, dates, the email address, routes) is set in Geist Mono with tabular figures, in prose as well as in tables.

**The Gothic Is Uppercase Rule.** League Gothic is only used uppercase and only at title size or larger. Below about 2.75rem it stops reading as a poster and starts reading as a squeezed label.

## Layout

Full-bleed horizontal bands stacked down the page, each a single field (cobalt or cream), separated by 2px black rules instead of gaps or cards. Content runs to a 24px gutter on phones and a 40px gutter from md. Lists are rows, not grids of cards: each system is one full-width row (name and summary, stats, link) with 32px vertical padding on phones and 44px from md. Small collections (the systems strip, "Also in production", fact lists) are grids whose dividing lines are 2px black.

The first screen is the poster: on desktop a cobalt sheet with the name split by the standing Character (EITAN left, RAFAEL right), then a cream stub with the role, lead, two proof lines and both actions, then the systems strip, all inside `100svh`. On a phone the name stacks and the Character stands to the right, and both actions stay on the first screen at 390px. Nothing scrolls sideways at any width.

## Elevation & Depth

Flat by construction. There are no shadows, no blur and no gradients anywhere in the poster world. Depth comes only from paint order: a cobalt field sits on cream, cream sits on cobalt, and the Character overlaps the name. Hover is shown by a whole surface changing colour, never by lifting it.

### Named Rules
**The Printed Sheet Rule.** If a treatment could not be screen-printed in three flat inks (a drop shadow, a glow, a gradient, frosted glass), it does not belong here.

## Shapes

Square corners on everything (0px), including buttons, focus outlines and scrollbar thumbs. Edges are drawn with 2px black rules. The only non-rectangular forms are the letterforms and the Character's pixel silhouette.

## Components

### Buttons
Two actions, always as a pair: a filled one and an outlined one.
- **Shape:** square (0px).
- **Primary** ("Email me"): cobalt fill, paper text, Geist 600, 12px by 20px, with a trailing arrow.
- **Outline** ("Download résumé"): transparent, ink text, 2px ink border, 10px by 20px, with a trailing download arrow.
- **Hover / Focus:** both fill with ink and turn the text paper. Focus is a 3px outline offset 3px: cobalt on cream, paper on cobalt.

### Navigation
Geist Mono 12px, uppercase, 0.08em tracking, set directly on the cobalt sheet with no bar behind it. Hover underlines. Case studies replace it with a back link ("Eitan Rafael") and the demo route.

### Systems strip
The last band of the first screen: a note cell and one cell per system (name, tagline), separated by 2px black rules. Each cell fills cobalt on hover, and its tagline turns from faded ink to mist.

### System row
The main list on the home page. A full-width row with a 2px black top rule: the system name in Title type and its summary on the left, stats (Data values over Labels) in the middle, "Open the case study" with an arrow on the right. The whole row is one link and fills cobalt on hover; the arrow nudges 4px right.

### Demo frame
How a case study shows its demo. A 2px black box with a black address bar (the real route in mono, "Open in a tab" on the right). From `lg` the body is a still of the real demo with a cobalt slab in the bottom-left corner: a cream play square and "Start the demo" in gothic. On hover the slab turns cream with black type and the play square turns cobalt, so it stays legible over the dark still. Below `lg` it is a cobalt panel that opens the demo in a new tab.

### Contact sheet
Every poster page ends on cobalt: a giant gothic "Email me" link that slides in on scroll, the roles line, the email in mono, "Download résumé" and LinkedIn.

### The Character
The signature. A pixel-art figure with seven faces, standing unframed on the name sheet. Idle: breathes (a 1.2% vertical scale over 4.2s) and blinks. With a fine pointer: eyes follow the cursor, grin on hover, wink on double-click, and he can be grabbed, flung and dropped (spring physics, a squash on a long drop). On touch he only breathes and blinks; with reduced motion he is still.

## Do's and Don'ts

### Do:
- **Do** lay cobalt down as whole regions or full hover fills (The Field Rule).
- **Do** set every checkable number in Geist Mono with tabular figures.
- **Do** separate rows and cells with 2px black rules instead of gaps, cards or shadows.
- **Do** ship every word visible in the server HTML. Load animations run only when the visitor allows motion; scroll reveals hide only what the Reveal component has marked after hydration.
- **Do** switch secondary text to mist whenever its surface turns cobalt.

### Don't:
- **Don't** set ink on cobalt; use paper or mist (The No Black-On-Blue Rule).
- **Don't** round a corner, add a shadow, a gradient or a blur (The Printed Sheet Rule).
- **Don't** use League Gothic in lowercase or below title size.
- **Don't** add a second illustration, or put the Character in a frame, card or label.
- **Don't** move the Character out of the first screen or change his face by section.
- **Don't** restyle the demos to match the poster; they keep their own look and their synthetic-data badge.
