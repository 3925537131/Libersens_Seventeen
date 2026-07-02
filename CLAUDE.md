# CLAUDE.md

Project instructions for Claude Code. Read this before making changes.

## What this project is

A single-page portfolio site for a creative studio ("Odd Studio" — placeholder name, may be renamed). It is a **static site**: plain HTML, CSS, and vanilla JavaScript. No framework, no build step, no bundler, no package.json. It is deployed on Vercel, which serves the files directly.

The visual direction is a modern creative-agency aesthetic: dark background, warm off-white text, one electric-indigo accent, serif display type, smooth scroll, and scroll-triggered reveal animations.

## Owner context

- The owner is a **beginner** at web development. Explain changes in plain language, avoid unexplained jargon, and don't assume familiarity with terminal workflows, git internals, or build tooling.
- Prefer simple, readable solutions over clever or abstract ones. Readability beats brevity here.
- When suggesting a change, say what the change does and why, not just the diff.

## File structure

```
index.html   → all page markup (nav, hero, work, about, contact)
style.css    → all styling; design tokens are CSS variables in :root at the top
app.js       → project data + interactions (Lenis, GSAP, grid builder, sound toggle)
```

That's the whole site. There are no other source files.

## Key conventions — respect these

- **Design tokens live in `:root` in style.css.** Colours, easing, and border lines are variables (`--ink`, `--bone`, `--accent`, `--muted`, `--line`, `--ease`). Change colours by editing these variables, not by hardcoding hex values elsewhere.
- **Projects are data, not markup.** The portfolio grid is generated in `app.js` from the `projects` array (name, tag, image). To add/edit/remove a project, edit that array — do NOT hand-write card HTML in index.html. This array is effectively the site's mini CMS.
- **Reveal animations** work via the `data-reveal` attribute. Any element given `data-reveal` starts hidden and animates in on scroll (handled by GSAP in app.js). Add that attribute to new elements that should animate in.
- **Libraries load from CDN** via `<script>` tags in index.html (GSAP, ScrollTrigger, Lenis). There is no npm install. If a new library is needed, add it as a CDN script tag.
- **Smooth scroll is Lenis.** GSAP ScrollTrigger is synced to it in app.js — don't add a competing scroll library.
- Keep it accessible: preserve the `prefers-reduced-motion` block in style.css, keep alt text on images, and maintain visible focus states.

## How deployment works

The repo is connected to Vercel. Pushing to the main branch triggers an automatic redeploy — there is no build command to run. So committing and pushing is all that's needed to update the live site.

## Current status

The core site is complete and live: hero with Vimeo background video, animated marquee, generated project grid, about section, contact section, smooth scroll, and scroll reveals.

## Deferred features (the goal list — not yet built)

These are the intended next additions, roughly in priority order:

1. **Custom cursor** — a small custom cursor element that reacts on hover over links and project cards.
2. **Project detail pages** — individual pages per project. Since there's no framework, this likely means a template page + linking, or a lightweight approach that fits a static site. Discuss the approach before building.
3. **Real video sound** — the hero video is currently muted for autoplay, and the "Sound" toggle in the nav is only a visual demo. Wiring real audio requires the Vimeo Player SDK. Implement the toggle properly against that SDK.
4. **Page / section transitions** — smoother transitions between sections or into project pages (GSAP timelines).

When working on these, prefer solutions that keep the project a simple static site unless the owner explicitly agrees to introduce a framework or build step.

## Guardrails

- Do not introduce a build step, framework, or bundler without explicitly flagging it and getting agreement — it changes the whole deployment model and the owner is a beginner.
- Do not hardcode content that belongs in the `projects` array.
- Do not remove accessibility features (reduced-motion handling, focus states, alt text).
- When unsure about design "feel" (animation timing, easing), make a reasonable choice, show it, and invite the owner to adjust — this is taste work and iteration is expected.
