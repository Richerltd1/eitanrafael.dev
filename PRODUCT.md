# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Recruiters come first: in-house and agency recruiters screening for Forward Deployed Engineer and GTM Engineer roles first, then Solutions and automation roles, mostly at Israeli hi-tech and AI companies. They skim for about 90 seconds, on a laptop or a phone, usually after clicking a link from LinkedIn or a job application.

Hiring managers and engineering leads come second. They open a case study and the demo inside it to check the work is real.

## Product Purpose

Get the reader to do one of two things: email Eitan, or download his résumé.

The evidence is three production Systems, each one runnable in the browser on Synthetic Data. The case studies hold the detail; the home page holds the hook.

## Positioning

Evidence over claims. Eitan is a career-changer (sales and operations, now automation and integration engineering) with no traditional CS résumé, so the site shows his real systems instead of describing them. Ethed is his practice and is shown as proof of work, not as a separate brand.

## Operating Context

- Links are sent from LinkedIn, the résumé PDF and job applications.
- The résumé PDF is served from `/Eitan-Rafael-Resume.pdf` and rebuilt by `build_resume_pdf.py`.
- Every number on the site comes from the résumé. No number may be invented or rounded up.

## Constraints

- True résumé numbers only.
- Every Demo carries its synthetic-data badge.
- The Hebrew Demos stay right-to-left.
- Mobile never scrolls sideways.
- Content is readable without JavaScript (ADR 0003).
- Visitors who ask for reduced motion get a still page.
- Clients are named publicly (ADR 0002).

## Voice

Plain, first person, complete sentences. Eitan has rejected copywriter taglines as corny. No "passionate about", no "crafting experiences".

## Brand Assets

- The Character: a pixel-art figure of Eitan with seven finished faces, `public/portraits/portrait-0..6.webp` (neutral, grin, wink, worried, wink with OK sign, laugh, surprised).
- Contact: email `ethedoss@gmail.com`, LinkedIn `linkedin.com/in/eitanrafaelo`.
