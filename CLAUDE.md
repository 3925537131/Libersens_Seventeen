# CLAUDE.md

Project instructions for Claude Code. Read this before making changes.

## What this project is

A portfolio site for a creative agency ("Seventeen" — placeholder name). It is a **static site**: plain HTML, CSS, and vanilla JavaScript. No framework, no build step, no bundler, no package.json. It is deployed on Vercel, which serves the files directly.

The design **closely follows [seventeenagency.com](https://www.seventeenagency.com/)** (which is a Webflow site; we re-create its look/feel by hand). Fonts are Archivo (grotesque), one restrained blue accent, custom cursor.

**The homepage (`index.html`) is the colour-block stream** — a white page with a single vertical column of solid-colour blocks, one per product, running down the centre. It scrolls as an **infinite loop** (a fixed set of products that repeats seamlessly). Interactions: hovering a block shows its title/tagline to the right and lengthens that block + its 2 neighbours; hovering a category (left list) lengthens the blocks in that category; an **eye toggle** (right) switches every block between solid colour and the product image (default = colour). Chrome: logo top-left, About/Contact top-right, "A Creative Agency" bottom-right.

It is **multi-page** in the lightest possible way: the homepage plus ONE reusable project template (`project.html`) that renders any project from its URL — `project.html?id=SLUG` (each colour block links here). Project pages are a separate, light/editorial layout. There is no per-project HTML file.

## Owner context

- The owner is a **beginner** at web development. Explain changes in plain language, avoid unexplained jargon, and don't assume familiarity with terminal workflows, git internals, or build tooling.
- Prefer simple, readable solutions over clever or abstract ones. Readability beats brevity here.
- When suggesting a change, say what the change does and why, not just the diff.

## File structure

```
index.html    → homepage markup (chrome + the empty stream/category containers)
project.html  → ONE reusable project detail template (filled in from the URL)
style.css     → all styling; design tokens are CSS variables in :root at the top
data.js       → the "CMS": window.SITE = { categories, projects[] }. Shared by both pages.
app.js        → homepage: builds the block stream + category list, infinite-loop scroll,
                block/category hover, eye (image) toggle, cursor
project.js    → reads ?id=SLUG, finds the project in data.js, builds the detail page
```

`data.js` is the single source of truth for content — both the homepage blocks and every
project page read from it. Each product has a `color` (its block colour). The optional
`assets/` folder holds real media (see below).

Note: script/style tags in `index.html` carry a `?v=N` cache-buster (e.g. `data.js?v=2`).
Bump the number when you change that file if a browser is serving a stale copy.

## Key conventions — respect these

- **Design tokens live in `:root` in style.css.** Colours, easing, and border lines are variables (`--paper` background, `--ink` text, `--muted`, `--accent`, `--line`, `--paper-2`, `--ease`). Change colours by editing these variables, not by hardcoding hex values elsewhere.
- **Projects are data, not markup.** Every project is one object in the `projects` array in `data.js`. The homepage blocks AND each project page are generated from it. To add/edit/remove a project, edit that array — do NOT hand-write block or project HTML. Each project needs a unique `slug` (used in `project.html?id=SLUG`) and a `color` (its block colour). This array is the site's mini CMS.
- **Real media goes in `assets/`.** Project images use the `poster` field (Unsplash placeholders for now). A project can also have a `video` (e.g. `"assets/viasat.mp4"`) used as its project-page cover; missing media degrades to the poster image.
- **Reveal animations (project pages)** use the `data-reveal` attribute — any such element starts hidden and fades in on scroll (handled by GSAP in `project.js`). The homepage doesn't use this; its motion is the block hover/scroll logic in `app.js`.
- **Libraries load from CDN** via `<script>` tags (no npm install). The homepage loads only GSAP; project pages load GSAP + ScrollTrigger + SplitText + Lenis. Add any new library as a CDN script tag.
- **Smooth scroll differs per page.** Project pages use Lenis (synced to GSAP ScrollTrigger). The homepage has its own custom loop scroll — don't add Lenis there.
- Keep it accessible: preserve the `prefers-reduced-motion` block in style.css, keep alt text on images, and maintain visible focus states.

## How deployment works

The repo is connected to Vercel. Pushing to the main branch triggers an automatic redeploy — there is no build command to run. So committing and pushing is all that's needed to update the live site.

## Current status

**Homepage = the colour-block stream** (see "What this project is"). Complete + verified:
- Vertical column of colour blocks (one per product), centred, right edge on a "spine" at ~52%.
- **Infinite loop scroll** — `app.js` renders a few copies of the product run and eases a `target`/`current` offset each frame, wrapping by one run's height so it loops with no seam. Driven by wheel + touch + arrow/page keys (no Lenis on the homepage).
- **Block hover** → title/tagline label to the right (name stacked above a highlighted tagline) + the block and its 2 DOM neighbours widen (`.is-hover` / `.is-near`).
- **Category hover** (left list) → widens every block in that category (`.is-cat`) and marks the category active.
- **Eye toggle** (right) → `.show-images` on the stream swaps every block from solid colour to its product image; the eye icon opens.
- **Custom cursor** (dot that grows over links/blocks).

Project pages (separate, light/editorial layout) still have their own **animation system**: line-by-line title reveals (GSAP 3.13 **SplitText**), image "curtain" reveals (clip-path + scale), fade-ups on `[data-reveal]`, smooth scroll (Lenis). All guarded behind `hasGSAP` / `hasSplit` / `reduceMotion`.

Homepage sizing constant: `BLOCK_H` in `app.js` MUST match the `.block` height in `style.css` (the loop maths depends on it).

Note: block images are Unsplash placeholders; per-project video + the showreel default to a local `assets/showreel.mp4` the owner adds. Swap these for real assets.

## Deferred features (the goal list — not yet built)

1. **About + Contact pages** — the real site has these two extra pages (the homepage's top-right links currently point at `#`). Build them next.
2. **Real assets** — replace Unsplash placeholders with real project images.
3. **Project page polish** — richer per-project galleries / page transitions.

When working on these, prefer solutions that keep the project a simple static site unless the owner explicitly agrees to introduce a framework or build step.

## Guardrails

- Do not introduce a build step, framework, or bundler without explicitly flagging it and getting agreement — it changes the whole deployment model and the owner is a beginner.
- Do not hardcode content that belongs in the `projects` array.
- Do not remove accessibility features (reduced-motion handling, focus states, alt text).
- When unsure about design "feel" (animation timing, easing), make a reasonable choice, show it, and invite the owner to adjust — this is taste work and iteration is expected.
