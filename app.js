/* ============================================================
   LIBERSENS — app.js  (homepage: the colour-block stream)
   1. Build the category list (left)
   2. Build the looping block column
   3. Infinite scroll (wheel + touch, seamless loop)
   4. Block hover — title label + lengthen the block & its neighbours
   5. Category hover — lengthen the blocks in that category
   6. Eye toggle — solid colours <-> product images
   7. Custom cursor
   Product data comes from data.js (window.SITE).
   ============================================================ */

const SITE = window.SITE;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasGSAP = typeof gsap !== "undefined";

const products = SITE.projects;
const N = products.length;

/* Height of one block. MUST match the height set in style.css (.block). */
const BLOCK_H = 116;
const setHeight = N * BLOCK_H;   /* height of one full run of products */

/* -------- 1. CATEGORY LIST -------------------------------- */
const cats = document.getElementById("cats");
SITE.categories.forEach((cat) => {
  const b = document.createElement("button");
  b.className = "cat";
  b.textContent = cat;
  b.dataset.cat = cat;
  cats.appendChild(b);
});

/* -------- 2. BUILD THE LOOPING COLUMN --------------------- */
const stream = document.getElementById("stream");
const track = document.getElementById("track");

function makeBlock(p) {
  const a = document.createElement("a");
  a.className = "block";
  a.href = `project.html?id=${p.slug}`;
  a.dataset.cats = p.categories.join(",");
  a.dataset.name = p.name;
  a.dataset.tag = p.summary;
  a.style.setProperty("--c", p.color || "#111");
  a.style.setProperty("--img", `url(${p.poster})`);
  a.setAttribute("aria-label", p.name);
  return a;
}

/* Render enough copies of the product run to fill the viewport with
   room to spare, so the loop never shows a gap. (Floor the height so a
   0 reading at load can't under-render.) */
const vh = Math.max(window.innerHeight || 0, document.documentElement.clientHeight || 0, 800);
const copies = Math.max(3, Math.ceil(vh / setHeight) + 2);
for (let c = 0; c < copies; c++) {
  products.forEach((p) => track.appendChild(makeBlock(p)));
}

/* -------- 3. INFINITE SCROLL ------------------------------ */
/* We drive our own scroll: wheel/touch nudge a target, we ease toward
   it each frame, and wrap the position by one product-run height so it
   loops forever with no visible seam. */
let target = 0;
let current = 0;
const wrap = (v) => ((v % setHeight) + setHeight) % setHeight;

window.addEventListener("wheel", (e) => {
  e.preventDefault();
  target += e.deltaY;
}, { passive: false });

let touchY = null;
window.addEventListener("touchstart", (e) => { touchY = e.touches[0].clientY; }, { passive: true });
window.addEventListener("touchmove", (e) => {
  if (touchY === null) return;
  const y = e.touches[0].clientY;
  target += touchY - y;
  touchY = y;
}, { passive: true });
window.addEventListener("touchend", () => { touchY = null; });

/* Arrow keys / space / page keys for accessibility. */
window.addEventListener("keydown", (e) => {
  const step = { ArrowDown: 80, ArrowUp: -80, PageDown: 500, PageUp: -500, " ": 500 };
  if (e.key in step) { target += step[e.key]; e.preventDefault(); }
});

function frame() {
  current += (target - current) * (reduceMotion ? 1 : 0.12);
  track.style.transform = `translateY(${-wrap(current)}px)`;
  if (hoveredBlock) positionLabel();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* -------- 4. BLOCK HOVER ---------------------------------- */
const label = document.getElementById("blockLabel");
const labelName = document.getElementById("labelName");
const labelTag = document.getElementById("labelTag");
let hoveredBlock = null;

function clearBlockHover() {
  if (hoveredBlock) {
    hoveredBlock.classList.remove("is-hover");
    const p = hoveredBlock.previousElementSibling;
    const n = hoveredBlock.nextElementSibling;
    if (p) p.classList.remove("is-near");
    if (n) n.classList.remove("is-near");
  }
  hoveredBlock = null;
  label.classList.remove("is-visible");
}

function positionLabel() {
  const r = hoveredBlock.getBoundingClientRect();
  label.style.top = r.top + r.height / 2 + "px";
}

track.addEventListener("mouseover", (e) => {
  const b = e.target.closest(".block");
  if (!b || b === hoveredBlock) return;
  clearBlockHover();
  hoveredBlock = b;
  b.classList.add("is-hover");
  const p = b.previousElementSibling;
  const n = b.nextElementSibling;
  if (p) p.classList.add("is-near");
  if (n) n.classList.add("is-near");
  labelName.textContent = b.dataset.name;
  labelTag.textContent = b.dataset.tag;
  label.classList.add("is-visible");
  positionLabel();
});

track.addEventListener("mouseout", (e) => {
  const b = e.target.closest(".block");
  if (!b) return;
  const to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(".block");
  if (to) return;   /* moving to another block — its mouseover handles it */
  clearBlockHover();
});

/* -------- 5. CATEGORY HOVER ------------------------------- */
const allBlocks = () => track.querySelectorAll(".block");

cats.addEventListener("mouseover", (e) => {
  const c = e.target.closest(".cat");
  if (!c) return;
  const cat = c.dataset.cat;
  cats.querySelectorAll(".cat").forEach((x) => x.classList.toggle("is-active", x === c));
  allBlocks().forEach((b) => {
    b.classList.toggle("is-cat", b.dataset.cats.split(",").includes(cat));
  });
});

cats.addEventListener("mouseleave", () => {
  cats.querySelectorAll(".cat").forEach((x) => x.classList.remove("is-active"));
  allBlocks().forEach((b) => b.classList.remove("is-cat"));
});

/* -------- 6. EYE TOGGLE (colours <-> images) -------------- */
const eye = document.getElementById("eyeToggle");
eye.addEventListener("click", () => {
  const on = stream.classList.toggle("show-images");
  eye.classList.toggle("is-open", on);
  eye.setAttribute("aria-pressed", String(on));
});

/* -------- 7. CUSTOM CURSOR -------------------------------- */
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && hasGSAP) {
  const cursor = document.getElementById("cursor");
  const moveX = gsap.quickTo(cursor, "x", { duration: 0.4, ease: "power3.out" });
  const moveY = gsap.quickTo(cursor, "y", { duration: 0.4, ease: "power3.out" });
  window.addEventListener("mousemove", (e) => { moveX(e.clientX); moveY(e.clientY); });
  document.addEventListener("mouseover", (e) => {
    if (e.target.closest("a, button")) cursor.classList.add("is-hover");
  });
  document.addEventListener("mouseout", (e) => {
    if (e.target.closest("a, button") &&
        !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest("a, button"))) {
      cursor.classList.remove("is-hover");
    }
  });
}

/* -------- 8. PAGE TRANSITIONS ----------------------------
   Two matching cascades so navigation never "hard cuts":
   - LEAVE: clicking a block sweeps every block to the left
     (staggered, top-to-bottom) and fades them out, THEN the
     project page loads — no blank white wait.
   - ENTER: when the homepage appears (first load after the
     intro, or when the user navigates BACK to it), the blocks
     rush in from the left in the same staggered way.
   Both fail safe: with no GSAP / reduced motion they no-op and
   navigation happens immediately. */

/* The left edge each block should fly to / from (screen-left). */
const flyLeftX = (i, el) => -(el.getBoundingClientRect().left + el.offsetWidth);

let entered = false;
function enterCascade() {
  if (entered) return;                 /* only the first reveal cascades */
  entered = true;
  if (!hasGSAP || reduceMotion) return;
  const blocks = Array.from(track.querySelectorAll(".block"));
  if (!blocks.length) return;
  gsap.from(blocks, {
    x: flyLeftX, opacity: 0,
    duration: 0.6, ease: "power3.out", stagger: 0.02,
  });
}

let leaving = false;
function leaveTo(href) {
  if (leaving) return;                 /* ignore double-clicks mid-transition */
  leaving = true;
  clearBlockHover();
  const blocks = Array.from(track.querySelectorAll(".block"));
  if (!hasGSAP || reduceMotion || !blocks.length) { window.location.href = href; return; }
  gsap.to(blocks, {
    x: (i, el) => -el.getBoundingClientRect().left,   /* left edge → screen-left */
    opacity: 0,
    duration: 0.5, ease: "power2.inOut", stagger: 0.02,
    onComplete: () => { window.location.href = href; },
  });
  /* Safety net: navigate even if the animation stalls (e.g. throttled tab). */
  setTimeout(() => { window.location.href = href; }, 1400);
}

/* Intercept block clicks so we can animate out before navigating.
   Modifier-clicks / non-left buttons fall through so "open in new
   tab" and the like keep working. */
track.addEventListener("click", (e) => {
  const a = e.target.closest(".block");
  if (!a) return;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  leaveTo(a.getAttribute("href"));
});

/* Back/forward cache: when the browser restores this page from its
   history cache, our JS does NOT re-run — so the DOM is restored exactly
   as we left it, i.e. blocks still faded/shifted from the leave cascade.
   Reset them and replay the enter cascade so the homepage comes back to
   life instead of showing a blank column. */
window.addEventListener("pageshow", (e) => {
  if (!e.persisted) return;                 /* only bfcache restores */
  leaving = false;
  const blocks = Array.from(track.querySelectorAll(".block"));
  if (hasGSAP && !reduceMotion) {
    gsap.set(blocks, { clearProps: "all" }); /* wipe leftover transform/opacity */
    entered = false;
    enterCascade();
  } else {
    blocks.forEach((b) => { b.style.opacity = ""; b.style.transform = ""; });
  }
});

/* -------- 9. INTRO ANIMATION -----------------------------
   Animated "Libersens" wordmark on load. The "L" appears first
   (centred), then the whole word slides into place as the rest
   of the letters reveal one by one. It lingers, then the white
   overlay fades away while the blocks cascade in. Fails safe:
   reduced-motion users (or a missing GSAP) get no animation and
   the overlay is dismissed immediately, so the site is never
   blocked. When the user arrives via the BACK button we skip the
   logo entirely and go straight to the block cascade.

   Timing knobs are grouped below — tweak these to taste. */
(function intro() {
  const intro = document.getElementById("intro");
  const word = document.getElementById("introWord");
  if (!intro || !word) return;

  /* --- timing (seconds, except HOLD_MS which is milliseconds) --- */
  const L_IN = 0.55;     /* how long the lone "L" takes to appear     */
  const PAUSE = 0.3;     /* beat the "L" holds alone before the word  */
  const WORD_IN = 0.6;   /* the slide + letter reveal of the rest     */
  const HOLD_MS = 650;   /* how long the finished logo lingers (~3s total intro) */

  let dismissed = false;
  function dismiss() {
    if (dismissed) return;
    dismissed = true;
    intro.classList.add("is-done");                 /* fade out (CSS) */
    enterCascade();                                 /* blocks rush in as it fades */
    intro.addEventListener("transitionend", () => intro.remove(), { once: true });
    setTimeout(() => intro.remove(), 1200);         /* fallback removal */
  }

  /* Arrived via the BACK button? Skip the logo — just clear the overlay
     instantly and let the blocks cascade in. */
  const cameBack = (performance.getEntriesByType("navigation")[0] || {}).type === "back_forward";
  if (cameBack) { dismissed = true; intro.remove(); enterCascade(); return; }

  /* Absolute safety net: whatever happens with the animation (e.g. the
     tab is opened in the background, so the browser throttles GSAP and
     its onComplete never fires), the overlay is guaranteed to clear so
     the site is never trapped behind it. Sized to outlast the whole
     intro (reveal + linger) plus a buffer. */
  const totalMs = (L_IN + PAUSE + WORD_IN) * 1000 + HOLD_MS;
  setTimeout(dismiss, totalMs + 2000);

  /* Build the wordmark one letter at a time so each can be animated. */
  const letters = "Libersens".split("").map((ch) => {
    const s = document.createElement("span");
    s.className = "intro__letter";
    s.textContent = ch;
    word.appendChild(s);
    return s;
  });

  /* No animation for reduced-motion users, or if GSAP didn't load:
     the word is already visible, so just clear the overlay. */
  if (reduceMotion || !hasGSAP) { dismiss(); return; }

  const first = letters[0];        /* the "L"          */
  const rest = letters.slice(1);   /* "ibersens"       */

  /* Play the timeline once fonts are ready, so we measure the real
     Archivo letter widths (a fallback timer covers older browsers). */
  let started = false;
  function play() {
    if (started) return;
    started = true;

    /* Shift the word right so the lone "L" starts dead-centre, then
       slide back to 0 as the rest of the letters come in. */
    const offset = (word.scrollWidth - first.offsetWidth) / 2;
    gsap.set(word, { x: offset });

    const tl = gsap.timeline({ onComplete: () => setTimeout(dismiss, HOLD_MS) });
    tl.from(first, { opacity: 0, scale: 0.5, y: 12, duration: L_IN, ease: "power3.out" });
    tl.to(word, { x: 0, duration: WORD_IN, ease: "power3.out" }, `+=${PAUSE}`);
    tl.from(rest, { opacity: 0, x: -16, duration: 0.45, stagger: 0.05, ease: "power3.out" }, "<");
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(play);
    setTimeout(play, 500);   /* fallback if fonts.ready is slow/unsupported */
  } else {
    play();
  }
})();
