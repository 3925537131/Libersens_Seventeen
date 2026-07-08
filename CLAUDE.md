# CLAUDE.md

Project instructions for Claude Code. Read this before making changes.

## What this project is

A portfolio site for a creative agency ("Seventeen" — placeholder name). It is a **static site**: plain HTML, CSS, and vanilla JavaScript. No framework, no build step, no bundler, no package.json. It is deployed on Vercel, which serves the files directly.

The design **closely follows [seventeenagency.com](https://www.seventeenagency.com/)**: a light, minimal creative-agency aesthetic — warm off-white background, near-black text, one restrained blue accent, big Archivo (grotesque) type, smooth scroll, scroll-triggered reveals, a hover-video project grid, and a custom cursor.

It is **multi-page** in the lightest possible way: a homepage (`index.html`) plus ONE reusable project template (`project.html`) that renders any project from its URL — `project.html?id=SLUG`. There is no per-project HTML file.

## Owner context

- The owner is a **beginner** at web development. Explain changes in plain language, avoid unexplained jargon, and don't assume familiarity with terminal workflows, git internals, or build tooling.
- Prefer simple, readable solutions over clever or abstract ones. Readability beats brevity here.
- When suggesting a change, say what the change does and why, not just the diff.

## File structure

```
index.html    → homepage markup (nav, hero, services, work, about, footer)
project.html  → ONE reusable project detail template (filled in from the URL)
style.css     → all styling; design tokens are CSS variables in :root at the top
data.js       → the "CMS": window.SITE = { categories, projects[] }. Shared by both pages.
app.js        → homepage interactions (services list, grid + filters, showreel modal, sound, cursor)
project.js    → reads ?id=SLUG, finds the project in data.js, builds the detail page
```

`data.js` is the single source of truth for content — both the homepage grid and every
project page read from it. The optional `assets/` folder holds real media (see below).

## Key conventions — respect these

- **Design tokens live in `:root` in style.css.** Colours, easing, and border lines are variables (`--paper` background, `--ink` text, `--muted`, `--accent`, `--line`, `--paper-2`, `--ease`). Change colours by editing these variables, not by hardcoding hex values elsewhere.
- **Projects are data, not markup.** Every project is one object in the `projects` array in `data.js`. The homepage grid AND each project page are generated from it. To add/edit/remove a project, edit that array — do NOT hand-write card or project HTML. Each project needs a unique `slug` (used in `project.html?id=SLUG`). This array is the site's mini CMS.
- **Real media goes in `assets/`.** The hero + showreel default to a still image; dropping a file at `assets/showreel.mp4` makes them play video. Per-project hover clips work the same way — set a project's `video` field to e.g. `"assets/viasat.mp4"`. Missing media degrades gracefully to the still image.
- **Reveal animations** work via the `data-reveal` attribute. Any element given `data-reveal` starts hidden and animates in on scroll (handled by GSAP in app.js). Add that attribute to new elements that should animate in.
- **Libraries load from CDN** via `<script>` tags in index.html (GSAP, ScrollTrigger, Lenis). There is no npm install. If a new library is needed, add it as a CDN script tag.
- **Smooth scroll is Lenis.** GSAP ScrollTrigger is synced to it in app.js — don't add a competing scroll library.
- Keep it accessible: preserve the `prefers-reduced-motion` block in style.css, keep alt text on images, and maintain visible focus states.

## How deployment works

The repo is connected to Vercel. Pushing to the main branch triggers an automatic redeploy — there is no build command to run. So committing and pushing is all that's needed to update the live site.

## Current status

Rebuilt to closely follow seventeenagency.com (light theme). Complete:
- Homepage: fixed nav that turns solid after the hero, full-bleed hero (still image + slow zoom; swappable for video), big "services" list, filterable hover-video project grid, about, oversized-brandmark footer.
- **Custom cursor** (dot that grows / shows a label over links + cards).
- **Project detail pages** via the single `project.html` template + `data.js` (title, cover, body, specs, gallery, "next project" link).
- **Showreel modal** — "Watch Showreel" opens a fullscreen player (plays `assets/showreel.mp4` with sound).
- **Sound toggle** in the nav genuinely mutes/unmutes the hero video (no longer a fake demo).
- **Animation system** (re-creating seventeenagency.com's feel) — a page-load intro that counts up then wipes away; line-by-line text reveals on the big headings (GSAP 3.13 **SplitText**); image "curtain" reveals (clip-path unmask + scale) on every thumbnail, cover, and gallery image; a subtle scroll-velocity **skew** on the work grid; smooth inertia scroll (Lenis). Fully responsive, reduced-motion respected (intro + transforms are disabled for those users).

Animation conventions (both `app.js` and `project.js`):
- `[data-reveal]` = simple fade-up (small bits: labels, filters, names, meta).
- Big headings get line reveals via helper functions (`revealLinesNow` / `revealLinesOnScroll`) — do NOT give these `data-reveal` (they animate transform, not opacity, so the base hidden state would trap them).
- Images get curtain reveals via `revealMedia(...)`.
- Everything is guarded behind `hasGSAP` / `hasSplit` / `reduceMotion` so a missing CDN or a reduced-motion visitor degrades gracefully to a static, fully-visible page.
- Libraries (CDN, no install): GSAP 3.13 + ScrollTrigger + **SplitText**, and Lenis.

Note: placeholder images are Unsplash and placeholder video is a local `assets/showreel.mp4` the owner adds. Swap these for real assets.

## Deferred features (the goal list — not yet built)

1. **Real assets** — replace Unsplash placeholders with real project images, and add `assets/showreel.mp4` (+ optional per-project hover clips) so the hero/grid show real film.
2. **Page / section transitions** — smoother GSAP transitions between the homepage and project pages (currently a normal page load).
3. **Project page galleries** — richer layouts per project (full-bleed images, video blocks) if the owner wants case studies to feel more bespoke.

When working on these, prefer solutions that keep the project a simple static site unless the owner explicitly agrees to introduce a framework or build step.

## Guardrails

- Do not introduce a build step, framework, or bundler without explicitly flagging it and getting agreement — it changes the whole deployment model and the owner is a beginner.
- Do not hardcode content that belongs in the `projects` array.
- Do not remove accessibility features (reduced-motion handling, focus states, alt text).
- When unsure about design "feel" (animation timing, easing), make a reasonable choice, show it, and invite the owner to adjust — this is taste work and iteration is expected.
