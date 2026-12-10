# Jenny Ngo Portfolio Implementation Plan

> Native execution (owner approved design; wants it built).

**Goal:** Static cinematic portfolio deployed on Vercel.
**Architecture:** index.html (all tabs as sections + sticky nav), prototypes/market-tool.html, prototypes/adhd-game.html, shared css/site.css + js/motion.js (GSAP from CDN).
**Tech Stack:** HTML, CSS, vanilla JS, GSAP 3 + ScrollTrigger (cdn.jsdelivr), Playwright for checks, Vercel static.
**Spec:** docs/2026-12-09-portfolio-design.md

## Global Constraints
- Content only from Jenny's profile doc; no invented metrics on prototypes beyond clearly-labelled hypotheses.
- prefers-reduced-motion → no animation, content visible.
- 375px–1440px no horizontal overflow.

## Review Focus
1. JS/CDN fails → content still visible (opacity not left at 0).
2. Mobile 375px: nav usable, headline not overflowing.
3. Placeholder Claude link clearly marked to replace.
4. All internal links resolve (no 404).
5. Keyboard focus visible on nav and buttons.

### Task 1: Shared styles + motion
Files: css/site.css, js/motion.js. Test: Playwright — page loads, no console errors.
### Task 2: Home page sections
Files: index.html. Test: Playwright — sections #about #prototypes #experience #aabt #dance #contact exist; screenshot 1440 + 375; no overflow.
### Task 3: Case study pages
Files: prototypes/market-tool.html, prototypes/adhd-game.html. Test: links from home resolve, screenshot.
### Task 4: Deploy to Vercel
vercel.json (cleanUrls). Test: deployed URL returns 200.
