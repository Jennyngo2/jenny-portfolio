# Jenny Ngo portfolio — design (approved 2026-12-09)

## Intent
Portfolio for music-tech business strategy / product roles (e.g. Spotify UK). Shows Jenny sees music from both sides: artist (dancer, AABT) and business (finance, ops).

## Goals / non-goals
- Goals: About, Prototypes (case studies: problem → analysis → insight → solution → live demo → metrics), Experience, AABT, Dance, Contact. Deployed on Vercel.
- Non-goals: CMS, blog engine, backend.
- Anti-goals: generic SaaS template look; walls of text (owner is visual, prefers concise).

## Approaches
1. Plain HTML/CSS/JS + GSAP, multi-page — CHOSEN (fast, light, easy to edit).
2. Next.js — rejected for now (more setup than needed).

## Decided
- Look: dark cinematic, huge thin display type, blurred motion, small editorial body (refs: NEONOVA, "language of dance", "Movement beyond limits").
- GSAP: SplitText-style headline reveal, ScrollTrigger reveals; reduced-motion fallback.
- Prototype pages: market-tool.html, adhd-game.html (concept).
- Claude link shown as preview card + "Try it live" button (claude links don't embed).
- Verify with Playwright (desktop + mobile) before deploy.

## Builder's calls
- Placeholder link `#` for Claude prototype until provided; abstract CSS motion hero until a photo is provided.
- Fonts: Fraunces-ish thin display via Google Fonts (Italiana / Inter Tight).
